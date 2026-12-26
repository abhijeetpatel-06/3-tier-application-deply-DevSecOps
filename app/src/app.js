const path = require('node:path');
const express = require('express');
const log = require('./logger');
const { register, track } = require('./metrics');
const { validateEmployee } = require('./validate');

// The repo is passed in so tests can run without a database.
function createApp(repo) {
  const app = express();
  app.disable('x-powered-by');
  app.use(track);
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  const notFound = (res) => res.status(404).json({ error: 'not found' });
  const parseId = (req) => (/^[1-9]\d{0,8}$/.test(req.params.id) ? Number(req.params.id) : null);

  function parseBody(req, res) {
    const { value, problems } = validateEmployee(req.body);
    if (!problems.length) return value;
    res.status(400).json({ error: problems.join(', ') });
    return null;
  }

  app.get('/health', async (req, res) => {
    try {
      await repo.ping();
      res.json({ status: 'ok', database: 'up' });
    } catch (err) {
      log.error('health check failed', { code: err.code });
      res.status(503).json({ status: 'error', database: 'down' });
    }
  });

  app.get('/metrics', async (req, res) => {
    res.type(register.contentType).send(await register.metrics());
  });

  app.get('/api/employees', async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 100) : '';
    res.json(await repo.list(search));
  });

  app.get('/api/employees/:id', async (req, res) => {
    const id = parseId(req);
    const row = id && (await repo.get(id));
    return row ? res.json(row) : notFound(res);
  });

  app.post('/api/employees', async (req, res) => {
    const data = parseBody(req, res);
    if (data) res.status(201).json(await repo.create(data));
  });

  app.put('/api/employees/:id', async (req, res) => {
    const id = parseId(req);
    if (!id || !(await repo.get(id))) return notFound(res);
    const data = parseBody(req, res);
    if (data) res.json(await repo.update(id, data));
  });

  app.delete('/api/employees/:id', async (req, res) => {
    const id = parseId(req);
    if (!id || !(await repo.remove(id))) return notFound(res);
    res.status(204).end();
  });

  app.use((req, res) => notFound(res));

  app.use((err, req, res, next) => {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'email already exists' });
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'bad request' });
    log.error('request failed', { method: req.method, path: req.path, code: err.code, reason: err.message });
    res.status(500).json({ error: 'internal error' });
  });

  return app;
}

module.exports = { createApp };

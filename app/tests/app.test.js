process.env.LOG_LEVEL = 'silent';
const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

const sample = { name: 'Asha', email: 'asha@example.com', department: 'Ops', position: 'Engineer' };

async function start(t, overrides) {
  const repo = { ping: async () => {}, list: async () => [], get: async () => undefined, create: async (e) => ({ id: 1, ...e }), remove: async () => false, ...overrides };
  const server = createApp(repo).listen(0);
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  return (path, method = 'GET', body) => fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body });
}

test('health reports database state', async (t) => {
  const call = await start(t, { ping: async () => { throw new Error('down'); } });
  assert.equal((await call('/health')).status, 503);
});

test('create validates input', async (t) => {
  const call = await start(t);
  assert.equal((await call('/api/employees', 'POST', JSON.stringify(sample))).status, 201);
  assert.equal((await call('/api/employees', 'POST', '{}')).status, 400);
  assert.equal((await call('/api/employees', 'POST', '{bad')).status, 400);
});

test('unknown ids give 404 and metrics are exposed', async (t) => {
  const call = await start(t);
  assert.equal((await call('/api/employees/abc')).status, 404);
  assert.equal((await call('/api/employees/9', 'DELETE')).status, 404);
  assert.match(await (await call('/metrics')).text(), /http_requests_total/);
});

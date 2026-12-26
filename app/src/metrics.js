const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const labelNames = ['method', 'route', 'status'];
const requests = new client.Counter({ name: 'http_requests_total', help: 'Requests served', labelNames, registers: [register] });
const errors = new client.Counter({ name: 'http_errors_total', help: 'Responses with status 400+', labelNames, registers: [register] });
const duration = new client.Histogram({
  name: 'http_request_duration_seconds', help: 'Request duration', labelNames,
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5], registers: [register],
});
const active = new client.Gauge({ name: 'http_active_requests', help: 'Requests in flight', registers: [register] });

function track(req, res, next) {
  const stop = duration.startTimer();
  active.inc();
  res.once('close', () => {
    // use the route pattern, not the raw URL, or every id becomes a new series
    const labels = { method: req.method, route: req.route?.path ?? 'other', status: res.statusCode };
    requests.inc(labels);
    if (res.statusCode >= 400) errors.inc(labels);
    stop(labels);
    active.dec();
  });
  next();
}

module.exports = { register, track };

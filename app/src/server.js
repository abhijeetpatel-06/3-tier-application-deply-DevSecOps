const log = require('./logger');
const { createApp } = require('./app');
const { createRepo } = require('./db');

async function main() {
  const repo = createRepo();
  // RDS or the local container may still be starting
  for (let attempt = 1; ; attempt++) {
    try {
      await repo.init();
      break;
    } catch (err) {
      log.error('database not ready', { attempt, code: err.code });
      if (attempt >= 10) throw err;
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
  const port = Number(process.env.PORT || 3000);
  const server = createApp(repo).listen(port, () => log.info('listening', { port }));

  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => server.close(() => repo.close().then(() => process.exit(0))));
  }
}

main().catch((err) => {
  log.error('startup failed', { reason: err.message });
  process.exit(1);
});

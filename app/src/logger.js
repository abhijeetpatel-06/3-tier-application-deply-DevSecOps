// One JSON object per line, so CloudWatch can filter on fields.
function write(level, message, extra = {}) {
  if (process.env.LOG_LEVEL === 'silent') return;
  console.log(JSON.stringify({ time: new Date().toISOString(), level, message, ...extra }));
}

module.exports = {
  info: (message, extra) => write('info', message, extra),
  error: (message, extra) => write('error', message, extra),
};

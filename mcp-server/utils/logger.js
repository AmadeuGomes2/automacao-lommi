const LEVELS = { info: 'INFO', warn: 'WARN', error: 'ERROR' };

function log(level, message, data) {
  const ts = new Date().toISOString();
  const line = `[${ts}] [${level}] ${message}`;
  if (data !== undefined) {
    process.stderr.write(line + ' ' + JSON.stringify(data) + '\n');
  } else {
    process.stderr.write(line + '\n');
  }
}

export const logger = {
  info:  (msg, data) => log(LEVELS.info,  msg, data),
  warn:  (msg, data) => log(LEVELS.warn,  msg, data),
  error: (msg, data) => log(LEVELS.error, msg, data),
};

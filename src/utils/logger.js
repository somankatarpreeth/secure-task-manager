const colors = {
  reset: "\x1b[0m",
  info: "\x1b[36m", // Cyan
  success: "\x1b[32m", // Green
  warn: "\x1b[33m", // Yellow
  error: "\x1b[31m", // Red
  timestamp: "\x1b[90m" // Dark Gray
};

const getTimestamp = () => {
  return new Date().toISOString();
};

const logger = {
  info(message, meta = '') {
    const time = getTimestamp();
    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify({ level: 'info', timestamp: time, message, meta }));
    } else {
      console.log(`${colors.timestamp}[${time}]${colors.reset} ${colors.info}[INFO]${colors.reset} ${message}`, meta ? JSON.stringify(meta, null, 2) : '');
    }
  },

  success(message, meta = '') {
    const time = getTimestamp();
    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify({ level: 'success', timestamp: time, message, meta }));
    } else {
      console.log(`${colors.timestamp}[${time}]${colors.reset} ${colors.success}[SUCCESS]${colors.reset} ${message}`, meta ? JSON.stringify(meta, null, 2) : '');
    }
  },

  warn(message, meta = '') {
    const time = getTimestamp();
    if (process.env.NODE_ENV === 'production') {
      console.warn(JSON.stringify({ level: 'warn', timestamp: time, message, meta }));
    } else {
      console.warn(`${colors.timestamp}[${time}]${colors.reset} ${colors.warn}[WARN]${colors.reset} ${message}`, meta ? JSON.stringify(meta, null, 2) : '');
    }
  },

  error(message, errorObj = null) {
    const time = getTimestamp();
    if (process.env.NODE_ENV === 'production') {
      const logPayload = { level: 'error', timestamp: time, message };
      if (errorObj) {
        logPayload.error = errorObj.message;
        logPayload.stack = errorObj.stack;
      }
      console.error(JSON.stringify(logPayload));
    } else {
      console.error(`${colors.timestamp}[${time}]${colors.reset} ${colors.error}[ERROR]${colors.reset} ${message}`);
      if (errorObj && errorObj.stack) {
        console.error(errorObj.stack);
      }
    }
  }
};

module.exports = logger;

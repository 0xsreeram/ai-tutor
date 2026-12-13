const crypto = require('crypto');

const LOG_LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = LOG_LEVELS[process.env.LOG_LEVEL] ?? (process.env.NODE_ENV === 'test' ? -1 : LOG_LEVELS.info);

function formatLog(level, message, meta = {}) {
    return JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        message,
        ...meta
    });
}

const logger = {
    error(message, meta) {
        if (currentLevel >= LOG_LEVELS.error) console.error(formatLog('error', message, meta));
    },
    warn(message, meta) {
        if (currentLevel >= LOG_LEVELS.warn) console.warn(formatLog('warn', message, meta));
    },
    info(message, meta) {
        if (currentLevel >= LOG_LEVELS.info) console.log(formatLog('info', message, meta));
    },
    debug(message, meta) {
        if (currentLevel >= LOG_LEVELS.debug) console.log(formatLog('debug', message, meta));
    }
};

function requestLogger(req, res, next) {
    const requestId = req.header('X-Request-Id') || crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const start = process.hrtime.bigint();
    res.on('finish', () => {
        const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
        logger.info('http_request', {
            requestId,
            method: req.method,
            path: req.originalUrl,
            statusCode: res.statusCode,
            durationMs: Math.round(durationMs * 100) / 100
        });
    });

    next();
}

module.exports = { logger, requestLogger };

const winston = require('winston'); 
const path = require('path');
const fs = require('fs');
require('winston-daily-rotate-file');

// Ensure logs directory exists
const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

const dailyRotateTransport = new winston.transports.DailyRotateFile({
    dirname: logDir,
    filename: 'application-%DATE %.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d'
});

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => { 
            return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
        })
    ),
    transports: [
        dailyRotateTransport,
        new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    ],
});

if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({ 
        format: winston.format.simple(), 
    }));
}

module.exports = logger;
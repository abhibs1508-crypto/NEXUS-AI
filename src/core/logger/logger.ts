import fs from 'fs';
import path from 'path';
import winston from 'winston';
import { env } from '../../config/env';
import { getRequestContext } from '../context/request-context';
import { sanitizeLogData } from './log-sanitizer';

const logsDir = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

const attachRequestContextAndSanitize = winston.format((info) => {
  const ctx = getRequestContext();
  if (ctx) {
    if (!info.request_id) {
      info.request_id = ctx.requestId;
    }
    if (!info.user_id && ctx.userId) {
      info.user_id = ctx.userId;
    }
    if (!info.organization_id && ctx.organizationId) {
      info.organization_id = ctx.organizationId;
    }
    if (!info.endpoint && ctx.endpoint) {
      info.endpoint = ctx.endpoint;
    }
  }

  for (const [key, val] of Object.entries(info)) {
    if (key !== 'level' && key !== 'timestamp' && key !== 'service' && key !== 'environment') {
      info[key] = sanitizeLogData(val);
    }
  }

  return info;
});

const developmentFormat = printf(({ level, message, timestamp: ts, stack, ...metadata }) => {
  const metaString = Object.keys(metadata).length > 0 ? ` ${JSON.stringify(metadata)}` : '';
  const logMessage = typeof stack === 'string' ? stack : String(message);
  return `${String(ts)} [${env.APP_NAME}] ${level}: ${logMessage}${metaString}`;
});

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  defaultMeta: { service: env.APP_NAME, environment: env.NODE_ENV },
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    attachRequestContextAndSanitize(),
    json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logsDir, 'application.log'),
      level: env.LOG_LEVEL,
    }),
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
    }),
    new winston.transports.Console({
      silent: env.NODE_ENV === 'test',
      format:
        env.NODE_ENV === 'production'
          ? combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }), json())
          : combine(
              colorize(),
              timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
              developmentFormat
            ),
    }),
  ],
});

export const auditLogger = winston.createLogger({
  level: 'info',
  defaultMeta: { service: env.APP_NAME, channel: 'AUDIT', environment: env.NODE_ENV },
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    attachRequestContextAndSanitize(),
    json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logsDir, 'audit.log'),
      level: 'info',
    }),
    ...(env.NODE_ENV !== 'test'
      ? [
          new winston.transports.Console({
            format:
              env.NODE_ENV === 'production'
                ? json()
                : combine(
                    colorize(),
                    timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
                    developmentFormat
                  ),
          }),
        ]
      : []),
  ],
});

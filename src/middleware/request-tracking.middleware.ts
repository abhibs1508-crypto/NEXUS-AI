import crypto from 'crypto';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import {
  requestContextStorage,
  RequestTrackingContext,
} from '../core/context/request-context';
import { logger } from '../core/logger/logger';

export const requestTrackingMiddleware: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const incomingRequestId = req.headers['x-request-id'];
  const requestId =
    typeof incomingRequestId === 'string' && incomingRequestId.trim().length > 0
      ? incomingRequestId.trim()
      : crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startTimeMs = Date.now();
  const context: RequestTrackingContext = {
    requestId,
    ipAddress: req.ip,
    endpoint: `${req.method} ${req.originalUrl}`,
    method: req.method,
    startTimeMs,
  };

  requestContextStorage.run(context, () => {
    res.on('finish', () => {
      const executionTimeMs = Date.now() - startTimeMs;
      const store = requestContextStorage.getStore();

      logger.info('HTTP Request Completed', {
        request_id: requestId,
        user_id: req.user?.userId ?? store?.userId ?? null,
        organization_id: req.user?.organizationId ?? store?.organizationId ?? null,
        endpoint: `${req.method} ${req.originalUrl}`,
        status_code: res.statusCode,
        execution_time: `${executionTimeMs}ms`,
        execution_time_ms: executionTimeMs,
        timestamp: new Date().toISOString(),
      });
    });

    next();
  });
};

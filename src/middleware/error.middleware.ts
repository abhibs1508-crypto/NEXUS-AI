import { Request, Response, NextFunction, ErrorRequestHandler, RequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { AppError, NotFoundError } from '../core/exceptions/app-error';
import { ErrorCode } from '../core/exceptions/error-codes';
import { logger } from '../core/logger/logger';
import { sendError } from '../core/utils/response.util';

export const notFoundHandler: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(
    new NotFoundError(
      `Route ${req.method} ${req.originalUrl} not found`,
      ErrorCode.RESOURCE_NOT_FOUND
    )
  );
};

export const globalErrorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error('Non-operational AppError encountered', {
        code: err.code,
        message: err.message,
        path: req.originalUrl,
        method: req.method,
        stack: err.stack,
      });
    } else {
      logger.warn('Operational error encountered', {
        code: err.code,
        statusCode: err.statusCode,
        message: err.message,
        path: req.originalUrl,
        method: req.method,
      });
    }

    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target)
        ? (err.meta?.target as string[]).join(', ')
        : 'field';
      sendError(
        res,
        409,
        ErrorCode.CONFLICT,
        `A record with this ${target} already exists.`
      );
      return;
    }

    if (err.code === 'P2025') {
      sendError(
        res,
        404,
        ErrorCode.RESOURCE_NOT_FOUND,
        'The requested database record was not found.'
      );
      return;
    }
  }

  if (err instanceof SyntaxError && 'body' in err) {
    sendError(res, 400, ErrorCode.BAD_REQUEST, 'Malformed JSON payload in request body');
    return;
  }

  const unknownErrorMessage =
    err instanceof Error ? err.message : 'An unexpected internal server error occurred';
  const unknownErrorStack = err instanceof Error ? err.stack : undefined;

  logger.error('Unhandled exception in request pipeline', {
    message: unknownErrorMessage,
    stack: unknownErrorStack,
    path: req.originalUrl,
    method: req.method,
  });

  sendError(
    res,
    500,
    ErrorCode.INTERNAL_SERVER_ERROR,
    'An unexpected internal server error occurred'
  );
};

import { Response } from 'express';
import { getRequestId } from '../context/request-context';
import { ErrorCodeType } from '../exceptions/error-codes';

export interface SuccessResponseEnvelope<T> {
  success: true;
  message: string;
  data: T;
  request_id?: string;
}

export interface ErrorResponseEnvelope {
  success: false;
  error: {
    code: ErrorCodeType;
    message: string;
    details?: Record<string, string[] | string>;
  };
  request_id?: string;
}

export const sendSuccess = <T>(
  res: Response,
  message: string,
  data: T,
  statusCode = 200
): Response<SuccessResponseEnvelope<T>> => {
  const requestId = getRequestId();
  if (requestId) {
    res.setHeader('X-Request-Id', requestId);
  }

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(requestId ? { request_id: requestId } : {}),
  });
};

export const sendError = (
  res: Response,
  statusCode: number,
  code: ErrorCodeType,
  message: string,
  details?: Record<string, string[] | string>
): Response<ErrorResponseEnvelope> => {
  const requestId = getRequestId();
  if (requestId) {
    res.setHeader('X-Request-Id', requestId);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
    ...(requestId ? { request_id: requestId } : {}),
  });
};

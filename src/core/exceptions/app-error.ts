import { ErrorCode, ErrorCodeType } from './error-codes';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCodeType;
  public readonly isOperational: boolean;
  public readonly details?: Record<string, string[] | string>;

  constructor(
    message: string,
    statusCode: number,
    code: ErrorCodeType,
    isOperational = true,
    details?: Record<string, string[] | string>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  public static notFound(code: ErrorCodeType, message: string): NotFoundError {
    return new NotFoundError(message, code);
  }

  public static badRequest(code: ErrorCodeType, message: string): BadRequestError {
    return new BadRequestError(message, code);
  }

  public static conflict(code: ErrorCodeType, message: string): ConflictError {
    return new ConflictError(message, code);
  }

  public static forbidden(code: ErrorCodeType, message: string): ForbiddenError {
    return new ForbiddenError(message, code);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', code: ErrorCodeType = ErrorCode.BAD_REQUEST) {
    super(message, 400, code);
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Validation failed',
    details?: Record<string, string[] | string>
  ) {
    super(message, 422, ErrorCode.VALIDATION_ERROR, true, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required', code: ErrorCodeType = ErrorCode.UNAUTHORIZED) {
    super(message, 401, code);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Access denied', code: ErrorCodeType = ErrorCode.FORBIDDEN) {
    super(message, 403, code);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', code: ErrorCodeType = ErrorCode.RESOURCE_NOT_FOUND) {
    super(message, 404, code);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict', code: ErrorCodeType = ErrorCode.CONFLICT) {
    super(message, 409, code);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(message, 429, ErrorCode.TOO_MANY_REQUESTS);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'An unexpected internal error occurred') {
    super(message, 500, ErrorCode.INTERNAL_SERVER_ERROR, false);
  }
}

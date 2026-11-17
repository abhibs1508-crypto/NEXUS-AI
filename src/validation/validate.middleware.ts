import { Request, Response, NextFunction, RequestHandler } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { ValidationError } from '../core/exceptions/app-error';

export const validateRequest = (schema: AnyZodObject): RequestHandler => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body as unknown,
        query: req.query as unknown,
        params: req.params as unknown,
      });

      if (parsed.body !== undefined) {
        req.body = parsed.body;
      }
      if (parsed.query !== undefined) {
        req.query = parsed.query;
      }
      if (parsed.params !== undefined) {
        req.params = parsed.params;
      }

      next();
    } catch (error: unknown) {
      if (error instanceof ZodError) {
        const formattedErrors: Record<string, string[]> = {};

        for (const issue of error.issues) {
          const pathKey = issue.path.slice(1).join('.') || issue.path.join('.') || 'request';
          if (!formattedErrors[pathKey]) {
            formattedErrors[pathKey] = [];
          }
          formattedErrors[pathKey].push(issue.message);
        }

        const firstIssueMessage = error.issues[0]?.message ?? 'Invalid request payload';
        next(new ValidationError(firstIssueMessage, formattedErrors));
        return;
      }
      next(error);
    }
  };
};

import { AuthenticatedUserContext } from '../core/rbac/rbac.types';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      user?: AuthenticatedUserContext;
    }
  }
}

export {};

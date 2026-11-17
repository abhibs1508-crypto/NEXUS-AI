import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../core/exceptions/app-error';
import { ErrorCode } from '../core/exceptions/error-codes';
import { SystemRole } from '../core/rbac/rbac.constants';

export const enforceTenantIsolation: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const user = req.user;

  if (!user || !user.organizationId) {
    next(new UnauthorizedError('Tenant context is missing', ErrorCode.UNAUTHORIZED));
    return;
  }

  // Platform SUPER_ADMIN can operate across tenants if needed
  if (user.roles.includes(SystemRole.SUPER_ADMIN)) {
    next();
    return;
  }

  const paramOrgId = req.params.organizationId;
  const headerOrgId = req.headers['x-organization-id'];

  if (typeof paramOrgId === 'string' && paramOrgId !== user.organizationId) {
    next(
      new ForbiddenError(
        'Cross-tenant resource access is forbidden',
        ErrorCode.TENANT_ACCESS_DENIED
      )
    );
    return;
  }

  if (typeof headerOrgId === 'string' && headerOrgId !== user.organizationId) {
    next(
      new ForbiddenError(
        'Cross-tenant header mismatch is forbidden',
        ErrorCode.TENANT_ACCESS_DENIED
      )
    );
    return;
  }

  next();
};

import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../core/exceptions/app-error';
import { ErrorCode } from '../core/exceptions/error-codes';
import {
  SystemPermissionName,
  SystemRole,
  SystemRoleName,
} from '../core/rbac/rbac.constants';
import { RbacCheckOptions } from '../core/rbac/rbac.types';

export const authorize = (options: RbacCheckOptions): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;

    if (!user) {
      next(new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED));
      return;
    }

    // Platform SUPER_ADMIN has unrestricted access
    if (user.roles.includes(SystemRole.SUPER_ADMIN)) {
      next();
      return;
    }

    if (options.roles && options.roles.length > 0) {
      const hasRequiredRole = options.roles.some((role) => user.roles.includes(role));
      if (!hasRequiredRole) {
        next(
          new ForbiddenError(
            `Access denied. Required role(s): ${options.roles.join(', ')}`,
            ErrorCode.INSUFFICIENT_ROLE
          )
        );
        return;
      }
    }

    if (options.permissions && options.permissions.length > 0) {
      const requireAll = options.requireAllPermissions ?? true;

      const hasPermissions = requireAll
        ? options.permissions.every((perm) => user.permissions.includes(perm))
        : options.permissions.some((perm) => user.permissions.includes(perm));

      if (!hasPermissions) {
        next(
          new ForbiddenError(
            `Access denied. Missing required permission(s): ${options.permissions.join(', ')}`,
            ErrorCode.INSUFFICIENT_PERMISSIONS
          )
        );
        return;
      }
    }

    next();
  };
};

export const requirePermissions = (
  ...permissions: (SystemPermissionName | string)[]
): RequestHandler => {
  return authorize({ permissions, requireAllPermissions: true });
};

export const requireAnyPermission = (
  ...permissions: (SystemPermissionName | string)[]
): RequestHandler => {
  return authorize({ permissions, requireAllPermissions: false });
};

export const requireRoles = (...roles: (SystemRoleName | string)[]): RequestHandler => {
  return authorize({ roles });
};

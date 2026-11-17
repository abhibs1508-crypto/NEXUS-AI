import { Request, Response, NextFunction, RequestHandler } from 'express';
import { prisma } from '../config/database';
import { jwtService } from '../core/auth/jwt.service';
import { updateRequestContextUser } from '../core/context/request-context';
import { ForbiddenError, UnauthorizedError } from '../core/exceptions/app-error';
import { ErrorCode } from '../core/exceptions/error-codes';

export const authenticate: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError(
        'Missing or malformed Authorization header. Expected Bearer <token>',
        ErrorCode.UNAUTHORIZED
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedError('Access token is required', ErrorCode.UNAUTHORIZED);
    }

    const payload = jwtService.verifyAccessToken(token);

    const session = await prisma.userSession.findUnique({
      where: { id: payload.sessionId },
      include: {
        user: {
          include: {
            organization: true,
            userRoles: {
              include: {
                role: {
                  include: {
                    rolePermissions: {
                      include: {
                        permission: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!session || session.isRevoked || session.expiresAt < new Date()) {
      throw new UnauthorizedError(
        'Session has been revoked or expired. Please log in again.',
        ErrorCode.SESSION_REVOKED
      );
    }

    const { user } = session;

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError('User account is not active', ErrorCode.ACCOUNT_NOT_ACTIVE);
    }

    if (!user.organization.isActive) {
      throw new ForbiddenError(
        'Organization is currently deactivated',
        ErrorCode.ORGANIZATION_INACTIVE
      );
    }

    const roleNamesSet = new Set<string>();
    const permissionNamesSet = new Set<string>();

    for (const userRole of user.userRoles) {
      roleNamesSet.add(userRole.role.name);
      for (const rolePermission of userRole.role.rolePermissions) {
        permissionNamesSet.add(rolePermission.permission.name);
      }
    }

    req.user = {
      userId: user.id,
      organizationId: user.organizationId,
      email: user.email,
      sessionId: session.id,
      roles: Array.from(roleNamesSet),
      permissions: Array.from(permissionNamesSet),
    };

    updateRequestContextUser({
      userId: user.id,
      organizationId: user.organizationId,
    });

    next();
  } catch (error: unknown) {
    next(error);
  }
};

import { Request, Response, NextFunction } from 'express';
import {
  authorize,
  requireAnyPermission,
  requirePermissions,
  requireRoles,
} from '../../src/middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../src/middleware/tenant.middleware';
import { requireFeature } from '../../src/middleware/feature-flag.middleware';
import { featuresService } from '../../src/modules/features/features.service';
import { ForbiddenError, UnauthorizedError } from '../../src/core/exceptions/app-error';
import { SystemPermission, SystemRole } from '../../src/core/rbac/rbac.constants';

describe('RBAC, Tenant Isolation & Feature Flag Middleware Unit Tests', () => {
  let mockRes: Partial<Response>;
  let nextFn: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    mockRes = {};
    nextFn = jest.fn();
  });

  it('rejects unauthenticated requests with UnauthorizedError', () => {
    const req = {} as Request;
    const middleware = requirePermissions(SystemPermission.USER_READ);

    middleware(req, mockRes as Response, nextFn);

    expect(nextFn).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('allows SUPER_ADMIN unrestricted bypass across roles and permissions', () => {
    const req = {
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'root@nexus-ai.io',
        sessionId: 's-1',
        roles: [SystemRole.SUPER_ADMIN],
        permissions: [],
      },
    } as unknown as Request;

    const middleware = authorize({
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: [SystemPermission.ROLE_DELETE],
    });

    middleware(req, mockRes as Response, nextFn);

    expect(nextFn).toHaveBeenCalledWith();
  });

  it('enforces requirePermissions when user has all required permissions', () => {
    const req = {
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'admin@nexus-ai.io',
        sessionId: 's-1',
        roles: [SystemRole.ADMIN],
        permissions: [SystemPermission.USER_READ, SystemPermission.USER_CREATE],
      },
    } as unknown as Request;

    const middleware = requirePermissions(
      SystemPermission.USER_READ,
      SystemPermission.USER_CREATE
    );

    middleware(req, mockRes as Response, nextFn);
    expect(nextFn).toHaveBeenCalledWith();
  });

  it('blocks user missing required permission with ForbiddenError', () => {
    const req = {
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'emp@nexus-ai.io',
        sessionId: 's-1',
        roles: [SystemRole.EMPLOYEE],
        permissions: [SystemPermission.USER_READ],
      },
    } as unknown as Request;

    const middleware = requirePermissions(SystemPermission.ROLE_CREATE);
    middleware(req, mockRes as Response, nextFn);

    expect(nextFn).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('allows requireAnyPermission when at least one permission is present', () => {
    const req = {
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'emp@nexus-ai.io',
        sessionId: 's-1',
        roles: [SystemRole.EMPLOYEE],
        permissions: [SystemPermission.USER_READ],
      },
    } as unknown as Request;

    const middleware = requireAnyPermission(
      SystemPermission.ROLE_CREATE,
      SystemPermission.USER_READ
    );
    middleware(req, mockRes as Response, nextFn);

    expect(nextFn).toHaveBeenCalledWith();
  });

  it('enforces requireRoles properly', () => {
    const req = {
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'emp@nexus-ai.io',
        sessionId: 's-1',
        roles: [SystemRole.EMPLOYEE],
        permissions: [],
      },
    } as unknown as Request;

    const failMiddleware = requireRoles(SystemRole.HR_MANAGER);
    failMiddleware(req, mockRes as Response, nextFn);
    expect(nextFn).toHaveBeenCalledWith(expect.any(ForbiddenError));

    nextFn.mockClear();
    const passMiddleware = requireRoles(SystemRole.EMPLOYEE, SystemRole.HR_MANAGER);
    passMiddleware(req, mockRes as Response, nextFn);
    expect(nextFn).toHaveBeenCalledWith();
  });

  it('enforces tenant isolation for cross-tenant requests', () => {
    const req = {
      params: { organizationId: 'org-2' },
      headers: {},
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'owner@org1.com',
        sessionId: 's-1',
        roles: [SystemRole.ORGANIZATION_OWNER],
        permissions: [],
      },
    } as unknown as Request;

    enforceTenantIsolation(req, mockRes as Response, nextFn);
    expect(nextFn).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('enforces feature flags via requireFeature middleware', async () => {
    const spy = jest.spyOn(featuresService, 'isFeatureEnabled');
    spy.mockResolvedValueOnce(true);

    const req = {
      user: {
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'owner@org1.com',
        sessionId: 's-1',
        roles: [SystemRole.ORGANIZATION_OWNER],
        permissions: [],
      },
    } as unknown as Request;

    const middleware = requireFeature('HRMS');
    await middleware(req, mockRes as Response, nextFn);
    expect(nextFn).toHaveBeenCalledWith();

    nextFn.mockClear();
    spy.mockResolvedValueOnce(false);
    await middleware(req, mockRes as Response, nextFn);
    expect(nextFn).toHaveBeenCalledWith(expect.any(ForbiddenError));

    spy.mockRestore();
  });
});

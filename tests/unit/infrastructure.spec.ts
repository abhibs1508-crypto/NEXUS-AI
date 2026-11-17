import { JwtService } from '../../src/core/auth/jwt.service';
import { PasswordService } from '../../src/core/auth/password.service';
import { sanitizeLogData } from '../../src/core/logger/log-sanitizer';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../../src/core/exceptions/app-error';
import { RolesService } from '../../src/modules/roles/roles.service';
import { RolesRepository } from '../../src/modules/roles/roles.repository';
import { UsersService } from '../../src/modules/users/users.service';
import { UsersRepository } from '../../src/modules/users/users.repository';
import { FeaturesService } from '../../src/modules/features/features.service';
import { FeaturesRepository } from '../../src/modules/features/features.repository';
import { SettingsService } from '../../src/modules/settings/settings.service';
import { SettingsRepository } from '../../src/modules/settings/settings.repository';
import { AuditService } from '../../src/modules/audit/audit.service';
import { AuditRepository } from '../../src/modules/audit/audit.repository';

describe('Core Infrastructure, RBAC Roles, Users, Features, Settings & Audit Unit Tests', () => {
  describe('Log Sanitizer (No Passwords, JWTs, Refresh Tokens, Reset Tokens)', () => {
    it('redacts sensitive password and token fields recursively', () => {
      const payload = {
        email: 'user@nexus-ai.io',
        password: 'SuperSecretPassword!123',
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abc1234567890',
        refreshToken: 'refresh-secret-token',
        resetToken: 'reset-secret-token',
        nested: {
          newPassword: 'AnotherSecret!123',
          authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abc1234567890',
          safeField: 'visible-value',
        },
      };

      const sanitized = sanitizeLogData(payload) as Record<string, unknown>;
      const nested = sanitized.nested as Record<string, unknown>;

      expect(sanitized.email).toBe('user@nexus-ai.io');
      expect(sanitized.password).toBe('[REDACTED]');
      expect(sanitized.accessToken).toBe('[REDACTED]');
      expect(sanitized.refreshToken).toBe('[REDACTED]');
      expect(sanitized.resetToken).toBe('[REDACTED]');
      expect(nested.newPassword).toBe('[REDACTED]');
      expect(nested.authorization).toBe('[REDACTED]');
      expect(nested.safeField).toBe('visible-value');
    });
  });

  describe('JwtService & PasswordService', () => {
    const jwtSvc = new JwtService();
    const pwdSvc = new PasswordService();

    it('generates and verifies access and refresh tokens', () => {
      const pair = jwtSvc.generateTokenPair({
        userId: 'u-1',
        organizationId: 'org-1',
        email: 'ada@nexus-ai.io',
        sessionId: 'sess-1',
        tokenFamily: 'fam-1',
        roles: ['ORGANIZATION_OWNER'],
        permissions: ['organization.read'],
      });

      const accessDecoded = jwtSvc.verifyAccessToken(pair.accessToken);
      expect(accessDecoded.sub).toBe('u-1');
      expect(accessDecoded.orgId).toBe('org-1');

      const refreshDecoded = jwtSvc.verifyRefreshToken(pair.refreshToken);
      expect(refreshDecoded.sessionId).toBe('sess-1');
      expect(refreshDecoded.tokenFamily).toBe('fam-1');

      expect(() => jwtSvc.verifyAccessToken('invalid.token.value')).toThrow(
        UnauthorizedError
      );
      expect(() => jwtSvc.verifyRefreshToken(pair.accessToken)).toThrow(
        UnauthorizedError
      );
    });

    it('hashes and compares passwords with bcrypt', async () => {
      const hash = await pwdSvc.hashPassword('NexusPass@2026!');
      expect(await pwdSvc.comparePassword('NexusPass@2026!', hash)).toBe(true);
      expect(await pwdSvc.comparePassword('WrongPass', hash)).toBe(false);
    }, 15000);
  });

  describe('RolesService', () => {
    let mockRolesRepo: jest.Mocked<RolesRepository>;
    let rolesService: RolesService;
    const now = new Date();

    const sampleRole = {
      id: 'role-1',
      organizationId: 'org-1',
      name: 'CUSTOM_MANAGER',
      description: 'Custom role',
      isSystem: false,
      createdAt: now,
      updatedAt: now,
      _count: { userRoles: 2 },
      rolePermissions: [
        {
          id: 'rp-1',
          roleId: 'role-1',
          permissionId: 'p-1',
          assignedAt: now,
          permission: {
            id: 'p-1',
            name: 'user.read',
            module: 'user',
            action: 'read',
            description: 'Read users',
            createdAt: now,
            updatedAt: now,
          },
        },
      ],
    };

    beforeEach(() => {
      mockRolesRepo = {
        findAllByOrganization: jest.fn().mockResolvedValue([sampleRole]),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleRole),
        findByNameAndOrganization: jest.fn().mockResolvedValue(null),
        findAllPermissions: jest.fn().mockResolvedValue([sampleRole.rolePermissions[0].permission]),
        findPermissionsByNames: jest
          .fn()
          .mockResolvedValue([sampleRole.rolePermissions[0].permission]),
        createRole: jest.fn().mockResolvedValue(sampleRole),
        updateRole: jest.fn().mockResolvedValue(sampleRole),
        deleteRole: jest.fn().mockResolvedValue(undefined),
        setRolePermissions: jest.fn().mockResolvedValue(sampleRole),
      } as unknown as jest.Mocked<RolesRepository>;

      rolesService = new RolesService(mockRolesRepo);
    });

    it('lists, creates, updates, assigns permissions, and deletes custom roles', async () => {
      const list = await rolesService.listRoles('org-1');
      expect(list).toHaveLength(1);

      const perms = await rolesService.listAllPermissions();
      expect(perms[0].name).toBe('user.read');

      const created = await rolesService.createRole('org-1', {
        name: 'Custom Manager',
        permissions: ['user.read'],
      });
      expect(created.name).toBe('CUSTOM_MANAGER');

      const updated = await rolesService.updateRole('org-1', 'role-1', {
        name: 'Updated Manager',
      });
      expect(updated.id).toBe('role-1');

      const assigned = await rolesService.assignPermissionsToRole('org-1', 'role-1', {
        permissions: ['user.read'],
      });
      expect(assigned.permissions).toHaveLength(1);

      const deleted = await rolesService.deleteRole('org-1', 'role-1');
      expect(deleted.deleted).toBe(true);
    });

    it('prevents deleting or restricting system roles', async () => {
      mockRolesRepo.findByIdAndOrganization.mockResolvedValue({
        ...sampleRole,
        name: 'ORGANIZATION_OWNER',
        isSystem: true,
      });

      await expect(rolesService.deleteRole('org-1', 'role-1')).rejects.toThrow(
        ForbiddenError
      );
      await expect(
        rolesService.assignPermissionsToRole('org-1', 'role-1', { permissions: [] })
      ).rejects.toThrow(ForbiddenError);
    });
  });

  describe('UsersService', () => {
    let mockUsersRepo: jest.Mocked<UsersRepository>;
    let usersService: UsersService;
    const now = new Date();

    const sampleUser = {
      id: 'user-2',
      organizationId: 'org-1',
      email: 'member@nexus-ai.io',
      passwordHash: 'hash',
      firstName: 'Grace',
      lastName: 'Hopper',
      status: 'ACTIVE' as const,
      inviteTokenHash: null,
      inviteExpiresAt: null,
      invitedById: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
      userRoles: [
        {
          id: 'ur-1',
          userId: 'user-2',
          roleId: 'role-emp',
          assignedBy: 'user-1',
          assignedAt: now,
          role: {
            id: 'role-emp',
            organizationId: 'org-1',
            name: 'EMPLOYEE',
            description: 'Employee',
            isSystem: true,
            createdAt: now,
            updatedAt: now,
            rolePermissions: [],
          },
        },
      ],
    };

    beforeEach(() => {
      mockUsersRepo = {
        findAllByOrganization: jest
          .fn()
          .mockResolvedValue({ users: [sampleUser], total: 1 }),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleUser),
        findByEmail: jest.fn().mockResolvedValue(null),
        findOrganizationRolesByNames: jest.fn().mockResolvedValue([
          {
            id: 'role-emp',
            organizationId: 'org-1',
            name: 'EMPLOYEE',
            description: 'Employee',
            isSystem: true,
            createdAt: now,
            updatedAt: now,
          },
        ]),
        createInvitedUser: jest.fn().mockResolvedValue({
          ...sampleUser,
          status: 'INVITED',
        }),
        createActiveUser: jest.fn().mockResolvedValue(sampleUser),
        updateUser: jest.fn().mockResolvedValue(sampleUser),
        setUserRoles: jest.fn().mockResolvedValue(sampleUser),
        deleteUser: jest.fn().mockResolvedValue(undefined),
      } as unknown as jest.Mocked<UsersRepository>;

      usersService = new UsersService(mockUsersRepo);
    });

    it('lists, invites, creates, updates, assigns roles, and deletes users', async () => {
      const list = await usersService.listUsers('org-1', { page: 1, limit: 10 });
      expect(list.items).toHaveLength(1);

      const invited = await usersService.inviteUser('org-1', 'actor-1', {
        email: 'invitee@nexus-ai.io',
        firstName: 'Grace',
        lastName: 'Hopper',
        roles: ['EMPLOYEE'],
      });
      expect(invited.user.status).toBe('INVITED');

      const created = await usersService.createUser('org-1', 'actor-1', {
        email: 'new@nexus-ai.io',
        firstName: 'Alan',
        lastName: 'Turing',
        password: 'Password@123!',
        roles: ['EMPLOYEE'],
      });
      expect(created.email).toBe('member@nexus-ai.io');

      const updated = await usersService.updateUser('org-1', 'actor-1', 'user-2', {
        firstName: 'Rear Admiral Grace',
      });
      expect(updated.id).toBe('user-2');

      const rolesAssigned = await usersService.assignUserRoles(
        'org-1',
        'actor-1',
        'user-2',
        { roles: ['EMPLOYEE'] }
      );
      expect(rolesAssigned.roles[0].name).toBe('EMPLOYEE');

      const deleted = await usersService.deleteUser('org-1', 'actor-1', 'user-2');
      expect(deleted.deleted).toBe(true);

      await expect(
        usersService.deleteUser('org-1', 'user-2', 'user-2')
      ).rejects.toThrow(BadRequestError);
    });
  });

  describe('FeaturesService, SettingsService & AuditService', () => {
    const now = new Date();

    it('manages organization feature flags in FeaturesService', async () => {
      const sampleFeature = {
        id: 'feat-1',
        organizationId: 'org-1',
        featureKey: 'HRMS',
        isEnabled: true,
        createdAt: now,
        updatedAt: now,
      };
      const mockFeaturesRepo = {
        ensureDefaultFeaturesForOrganization: jest
          .fn()
          .mockResolvedValue([sampleFeature]),
        findByOrganizationAndKey: jest.fn().mockResolvedValue(sampleFeature),
        upsertFeatureFlag: jest
          .fn()
          .mockResolvedValue({ ...sampleFeature, isEnabled: false }),
        bulkUpsertFeatureFlags: jest.fn().mockResolvedValue([sampleFeature]),
      } as unknown as jest.Mocked<FeaturesRepository>;

      const featuresSvc = new FeaturesService(mockFeaturesRepo);

      const all = await featuresSvc.getOrganizationFeatures('org-1');
      expect(all[0].featureKey).toBe('HRMS');

      const enabled = await featuresSvc.isFeatureEnabled('org-1', 'HRMS');
      expect(enabled).toBe(true);

      const toggled = await featuresSvc.toggleFeatureFlag('org-1', 'HRMS', {
        isEnabled: false,
      });
      expect(toggled.isEnabled).toBe(false);

      const bulk = await featuresSvc.bulkUpdateFeatureFlags('org-1', {
        features: [{ featureKey: 'HRMS', isEnabled: true }],
      });
      expect(bulk).toHaveLength(1);
    });

    it('manages organization_settings in SettingsService', async () => {
      const sampleSetting = {
        id: 'set-1',
        organizationId: 'org-1',
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
        currency: 'USD',
        language: 'en',
        theme: 'light',
        createdAt: now,
        updatedAt: now,
      };
      const mockSettingsRepo = {
        findOrCreateByOrganizationId: jest.fn().mockResolvedValue(sampleSetting),
        updateByOrganizationId: jest
          .fn()
          .mockResolvedValue({ ...sampleSetting, theme: 'dark' }),
      } as unknown as jest.Mocked<SettingsRepository>;

      const settingsSvc = new SettingsService(mockSettingsRepo);
      const current = await settingsSvc.getSettings('org-1');
      expect(current.currency).toBe('USD');

      const updated = await settingsSvc.updateSettings('org-1', { theme: 'dark' });
      expect(updated.theme).toBe('dark');
    });

    it('records and lists audit logs in AuditService', async () => {
      const sampleAudit = {
        id: 'aud-1',
        organizationId: 'org-1',
        userId: 'u-1',
        requestId: 'req-1',
        action: 'USER_CREATED',
        resource: 'users',
        resourceId: 'u-2',
        oldValueJson: null,
        newValueJson: { email: 'new@nexus-ai.io' },
        ipAddress: '127.0.0.1',
        createdAt: now,
      };

      const mockAuditRepo = {
        create: jest.fn().mockResolvedValue(sampleAudit),
        findAllByOrganization: jest
          .fn()
          .mockResolvedValue({ logs: [sampleAudit], total: 1 }),
      } as unknown as jest.Mocked<AuditRepository>;

      const auditSvc = new AuditService(mockAuditRepo);
      const created = await auditSvc.record({
        organizationId: 'org-1',
        userId: 'u-1',
        action: 'USER_CREATED',
        resource: 'users',
        resourceId: 'u-2',
        newValue: { email: 'new@nexus-ai.io', password: 'secret' },
      });

      expect(created?.action).toBe('USER_CREATED');

      const listed = await auditSvc.listAuditLogs('org-1', { page: 1, limit: 10 });
      expect(listed.items).toHaveLength(1);
    });

    it('checks conflict and not found error constructors', () => {
      expect(new ConflictError().statusCode).toBe(409);
      expect(new NotFoundError().statusCode).toBe(404);
    });
  });
});

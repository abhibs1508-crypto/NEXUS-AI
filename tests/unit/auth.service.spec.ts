import { AuthService } from '../../src/modules/auth/auth.service';
import { AuthRepository, UserWithRelations } from '../../src/modules/auth/auth.repository';
import { PasswordService } from '../../src/core/auth/password.service';
import { JwtService } from '../../src/core/auth/jwt.service';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../../src/core/exceptions/app-error';

const createMockUserWithRelations = (
  overrides?: Partial<UserWithRelations>
): UserWithRelations => {
  const now = new Date();
  return {
    id: '11111111-1111-4111-8111-111111111111',
    organizationId: '22222222-2222-4222-8222-222222222222',
    email: 'owner@nexus-ai.io',
    passwordHash: '$2b$12$hashedpasswordvalue',
    firstName: 'Ada',
    lastName: 'Lovelace',
    status: 'ACTIVE',
    inviteTokenHash: null,
    inviteExpiresAt: null,
    invitedById: null,
    passwordResetTokenHash: null,
    passwordResetExpiresAt: null,
    lastLoginAt: now,
    createdAt: now,
    updatedAt: now,
    organization: {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Acme Robotics',
      slug: 'acme-robotics',
      domain: 'acmerobotics.com',
      industry: 'AI',
      size: '50',
      logoUrl: null,
      settings: {},
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    userRoles: [
      {
        id: '33333333-3333-4333-8333-333333333333',
        userId: '11111111-1111-4111-8111-111111111111',
        roleId: '44444444-4444-4444-8444-444444444444',
        assignedBy: '11111111-1111-4111-8111-111111111111',
        assignedAt: now,
        role: {
          id: '44444444-4444-4444-8444-444444444444',
          organizationId: '22222222-2222-4222-8222-222222222222',
          name: 'ORGANIZATION_OWNER',
          description: 'Owner',
          isSystem: true,
          createdAt: now,
          updatedAt: now,
          rolePermissions: [
            {
              id: '55555555-5555-4555-8555-555555555555',
              roleId: '44444444-4444-4444-8444-444444444444',
              permissionId: '66666666-6666-4666-8666-666666666666',
              assignedAt: now,
              permission: {
                id: '66666666-6666-4666-8666-666666666666',
                name: 'organization.read',
                module: 'organization',
                action: 'read',
                description: 'Read org',
                createdAt: now,
                updatedAt: now,
              },
            },
          ],
        },
      },
    ],
    ...overrides,
  };
};

describe('AuthService Unit Tests', () => {
  let mockRepo: jest.Mocked<AuthRepository>;
  let mockPasswords: jest.Mocked<PasswordService>;
  let mockTokens: jest.Mocked<JwtService>;
  let authService: AuthService;

  beforeEach(() => {
    mockRepo = {
      findUserByEmail: jest.fn(),
      findUserById: jest.fn(),
      findOrganizationBySlug: jest.fn(),
      findOrganizationByDomain: jest.fn(),
      registerOrganizationAndOwner: jest.fn(),
      createSession: jest.fn(),
      updateLastLogin: jest.fn(),
      findSessionByRefreshTokenHash: jest.fn(),
      findSessionById: jest.fn(),
      rotateSession: jest.fn(),
      revokeTokenFamily: jest.fn(),
      revokeSessionById: jest.fn(),
      revokeSessionByRefreshTokenHash: jest.fn(),
      revokeAllUserSessions: jest.fn(),
      savePasswordResetToken: jest.fn(),
      findUserByResetTokenHash: jest.fn(),
      updatePasswordAndClearResetToken: jest.fn(),
      findUserByInviteTokenHash: jest.fn(),
      activateInvitedUser: jest.fn(),
    } as unknown as jest.Mocked<AuthRepository>;

    mockPasswords = {
      hashPassword: jest.fn().mockResolvedValue('hashed-secret'),
      comparePassword: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<PasswordService>;

    mockTokens = {
      generateAccessToken: jest.fn().mockReturnValue('access-token-jwt'),
      generateRefreshToken: jest.fn().mockReturnValue({
        refreshToken: 'refresh-token-jwt',
        refreshExpiresAt: new Date(Date.now() + 86400000),
      }),
      generateTokenPair: jest.fn().mockReturnValue({
        accessToken: 'access-token-jwt',
        refreshToken: 'refresh-token-jwt',
        expiresIn: '15m',
        refreshExpiresAt: new Date(Date.now() + 86400000),
      }),
      verifyAccessToken: jest.fn(),
      verifyRefreshToken: jest.fn(),
      hashToken: jest.fn().mockReturnValue('hashed-token'),
      generateRandomOpaqueToken: jest.fn().mockReturnValue({
        rawToken: 'raw-opaque-token',
        tokenHash: 'hashed-opaque-token',
      }),
    } as unknown as jest.Mocked<JwtService>;

    authService = new AuthService(mockRepo, mockPasswords, mockTokens);
  });

  describe('register()', () => {
    it('registers organization, creates owner user, and returns JWT tokens', async () => {
      const mockUser = createMockUserWithRelations();
      mockRepo.findUserByEmail.mockResolvedValue(null);
      mockRepo.findOrganizationBySlug.mockResolvedValue(null);
      mockRepo.findOrganizationByDomain.mockResolvedValue(null);
      mockRepo.registerOrganizationAndOwner.mockResolvedValue(mockUser);

      const result = await authService.register(
        {
          organizationName: 'Acme Robotics',
          organizationSlug: 'acme-robotics',
          organizationDomain: 'acmerobotics.com',
          firstName: 'Ada',
          lastName: 'Lovelace',
          email: 'owner@nexus-ai.io',
          password: 'Password@123!',
        },
        { ipAddress: '127.0.0.1', userAgent: 'Jest' }
      );

      expect(result.user.email).toBe('owner@nexus-ai.io');
      expect(result.user.roles).toContain('ORGANIZATION_OWNER');
      expect(result.tokens.accessToken).toBe('access-token-jwt');
      expect(mockRepo.createSession).toHaveBeenCalledTimes(1);
    });

    it('throws ConflictError if email is already registered', async () => {
      mockRepo.findUserByEmail.mockResolvedValue(createMockUserWithRelations());

      await expect(
        authService.register(
          {
            organizationName: 'Acme',
            firstName: 'Ada',
            lastName: 'Lovelace',
            email: 'owner@nexus-ai.io',
            password: 'Password@123!',
          },
          {}
        )
      ).rejects.toThrow(ConflictError);
    });

    it('throws ConflictError if organization slug or domain is already taken', async () => {
      mockRepo.findUserByEmail.mockResolvedValue(null);
      mockRepo.findOrganizationBySlug.mockResolvedValue({ id: 'existing-org' });

      await expect(
        authService.register(
          {
            organizationName: 'Acme',
            organizationSlug: 'acme',
            firstName: 'Ada',
            lastName: 'Lovelace',
            email: 'new@nexus-ai.io',
            password: 'Password@123!',
          },
          {}
        )
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('login()', () => {
    it('validates credentials, creates session, and returns tokens', async () => {
      const mockUser = createMockUserWithRelations();
      mockRepo.findUserByEmail.mockResolvedValue(mockUser);
      mockPasswords.comparePassword.mockResolvedValue(true);

      const result = await authService.login(
        { email: 'owner@nexus-ai.io', password: 'Password@123!' },
        { ipAddress: '127.0.0.1' }
      );

      expect(result.user.id).toBe(mockUser.id);
      expect(result.tokens.accessToken).toBe('access-token-jwt');
      expect(mockRepo.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
    });

    it('throws UnauthorizedError when password does not match', async () => {
      mockRepo.findUserByEmail.mockResolvedValue(createMockUserWithRelations());
      mockPasswords.comparePassword.mockResolvedValue(false);

      await expect(
        authService.login({ email: 'owner@nexus-ai.io', password: 'wrong' }, {})
      ).rejects.toThrow(UnauthorizedError);
    });

    it('throws ForbiddenError when user status is SUSPENDED', async () => {
      mockRepo.findUserByEmail.mockResolvedValue(
        createMockUserWithRelations({ status: 'SUSPENDED' })
      );

      await expect(
        authService.login({ email: 'owner@nexus-ai.io', password: 'Password@123!' }, {})
      ).rejects.toThrow(ForbiddenError);
    });
  });

  describe('refreshToken()', () => {
    it('rotates refresh token and issues new token pair', async () => {
      const mockUser = createMockUserWithRelations();
      const now = new Date();
      mockTokens.verifyRefreshToken.mockReturnValue({
        sub: mockUser.id,
        orgId: mockUser.organizationId,
        sessionId: 'session-1',
        tokenFamily: 'family-1',
        jti: 'jti-1',
        type: 'refresh',
      });
      mockRepo.findSessionByRefreshTokenHash.mockResolvedValue({
        id: 'session-1',
        userId: mockUser.id,
        organizationId: mockUser.organizationId,
        refreshTokenHash: 'hashed-token',
        tokenFamily: 'family-1',
        userAgent: null,
        ipAddress: null,
        isRevoked: false,
        revokedAt: null,
        revokedReason: null,
        replacedBySessionId: null,
        expiresAt: new Date(Date.now() + 86400000),
        createdAt: now,
        updatedAt: now,
        user: mockUser,
      });

      const result = await authService.refreshToken(
        { refreshToken: 'valid-refresh-token' },
        {}
      );

      expect(result.tokens.accessToken).toBe('access-token-jwt');
      expect(mockRepo.rotateSession).toHaveBeenCalledTimes(1);
    });

    it('detects refresh token reuse and revokes entire token family', async () => {
      const mockUser = createMockUserWithRelations();
      const now = new Date();
      mockTokens.verifyRefreshToken.mockReturnValue({
        sub: mockUser.id,
        orgId: mockUser.organizationId,
        sessionId: 'session-1',
        tokenFamily: 'family-1',
        jti: 'jti-1',
        type: 'refresh',
      });
      mockRepo.findSessionByRefreshTokenHash.mockResolvedValue({
        id: 'session-1',
        userId: mockUser.id,
        organizationId: mockUser.organizationId,
        refreshTokenHash: 'hashed-token',
        tokenFamily: 'family-1',
        userAgent: null,
        ipAddress: null,
        isRevoked: true,
        revokedAt: now,
        revokedReason: 'TOKEN_ROTATED',
        replacedBySessionId: 'session-2',
        expiresAt: new Date(Date.now() + 86400000),
        createdAt: now,
        updatedAt: now,
        user: mockUser,
      });

      await expect(
        authService.refreshToken({ refreshToken: 'reused-token' }, {})
      ).rejects.toThrow(UnauthorizedError);

      expect(mockRepo.revokeTokenFamily).toHaveBeenCalledWith(
        'family-1',
        'REFRESH_TOKEN_REUSE_DETECTED'
      );
    });
  });

  describe('logout(), forgotPassword(), resetPassword(), acceptInvite(), getCurrentUser()', () => {
    it('revokes all sessions when revokeAll is true on logout', async () => {
      const res = await authService.logout('user-1', 'session-1', { revokeAll: true });
      expect(res.revoked).toBe(true);
      expect(mockRepo.revokeAllUserSessions).toHaveBeenCalledWith(
        'user-1',
        'USER_LOGOUT_ALL'
      );
    });

    it('revokes single session on standard logout', async () => {
      const res = await authService.logout('user-1', 'session-1', {
        refreshToken: 'rt-1',
      });
      expect(res.revoked).toBe(true);
      expect(mockRepo.revokeSessionById).toHaveBeenCalledWith('session-1', 'USER_LOGOUT');
    });

    it('generates password reset token for active user', async () => {
      mockRepo.findUserByEmail.mockResolvedValue(createMockUserWithRelations());
      const res = await authService.forgotPassword({ email: 'owner@nexus-ai.io' });
      expect(res.resetTokenGenerated).toBe(true);
      expect(mockRepo.savePasswordResetToken).toHaveBeenCalledTimes(1);
    });

    it('resets password when reset token is valid', async () => {
      mockRepo.findUserByResetTokenHash.mockResolvedValue(
        createMockUserWithRelations({
          passwordResetExpiresAt: new Date(Date.now() + 600000),
        })
      );
      const res = await authService.resetPassword({
        token: 'valid-token',
        newPassword: 'NewPassword@123!',
      });
      expect(res.passwordReset).toBe(true);
      expect(mockRepo.updatePasswordAndClearResetToken).toHaveBeenCalledTimes(1);
    });

    it('throws BadRequestError when reset token is expired', async () => {
      mockRepo.findUserByResetTokenHash.mockResolvedValue(
        createMockUserWithRelations({
          passwordResetExpiresAt: new Date(Date.now() - 60000),
        })
      );
      await expect(
        authService.resetPassword({
          token: 'expired-token',
          newPassword: 'NewPassword@123!',
        })
      ).rejects.toThrow(BadRequestError);
    });

    it('activates invited user on acceptInvite', async () => {
      const invitedUser = createMockUserWithRelations({
        status: 'INVITED',
        inviteExpiresAt: new Date(Date.now() + 3600000),
      });
      mockRepo.findUserByInviteTokenHash.mockResolvedValue(invitedUser);
      mockRepo.activateInvitedUser.mockResolvedValue(createMockUserWithRelations());

      const res = await authService.acceptInvite(
        {
          inviteToken: 'invite-token',
          firstName: 'Grace',
          lastName: 'Hopper',
          password: 'Password@123!',
        },
        {}
      );
      expect(res.tokens.accessToken).toBe('access-token-jwt');
    });

    it('retrieves current user or throws NotFoundError', async () => {
      mockRepo.findUserById.mockResolvedValueOnce(createMockUserWithRelations());
      const profile = await authService.getCurrentUser('user-1');
      expect(profile.email).toBe('owner@nexus-ai.io');

      mockRepo.findUserById.mockResolvedValueOnce(null);
      await expect(authService.getCurrentUser('missing')).rejects.toThrow(NotFoundError);
    });
  });
});

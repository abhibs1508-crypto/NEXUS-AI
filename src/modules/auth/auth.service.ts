import crypto from 'crypto';
import { env } from '../../config/env';
import { jwtService, JwtService } from '../../core/auth/jwt.service';
import { passwordService, PasswordService } from '../../core/auth/password.service';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import { AuthRepository, authRepository, UserWithRelations } from './auth.repository';
import {
  AcceptInviteRequestDto,
  AuthenticatedUserSummary,
  AuthResponseDto,
  ForgotPasswordRequestDto,
  ForgotPasswordResponseDto,
  LoginRequestDto,
  LogoutRequestDto,
  RefreshTokenRequestDto,
  RegisterRequestDto,
  RequestMetadata,
  ResetPasswordRequestDto,
} from './auth.types';

export class AuthService {
  constructor(
    private readonly repository: AuthRepository = authRepository,
    private readonly passwords: PasswordService = passwordService,
    private readonly tokens: JwtService = jwtService
  ) {}

  private extractRolesAndPermissions(user: UserWithRelations): {
    roles: string[];
    permissions: string[];
  } {
    const roleSet = new Set<string>();
    const permissionSet = new Set<string>();

    for (const userRole of user.userRoles) {
      roleSet.add(userRole.role.name);
      for (const rolePermission of userRole.role.rolePermissions) {
        permissionSet.add(rolePermission.permission.name);
      }
    }

    return {
      roles: Array.from(roleSet),
      permissions: Array.from(permissionSet),
    };
  }

  private buildUserSummary(user: UserWithRelations): AuthenticatedUserSummary {
    const { roles, permissions } = this.extractRolesAndPermissions(user);
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      organization: {
        id: user.organization.id,
        name: user.organization.name,
        slug: user.organization.slug,
      },
      roles,
      permissions,
    };
  }

  private generateSlug(name: string): string {
    const baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);

    const suffix = crypto.randomBytes(3).toString('hex');
    return `${baseSlug || 'org'}-${suffix}`;
  }

  public async register(
    dto: RegisterRequestDto,
    metadata: RequestMetadata
  ): Promise<AuthResponseDto> {
    const existingUser = await this.repository.findUserByEmail(dto.email);
    if (existingUser) {
      throw new ConflictError(
        'An account with this email address already exists',
        ErrorCode.EMAIL_ALREADY_EXISTS
      );
    }

    const slug = dto.organizationSlug ?? this.generateSlug(dto.organizationName);
    const existingSlug = await this.repository.findOrganizationBySlug(slug);
    if (existingSlug) {
      throw new ConflictError(
        'Organization slug is already in use',
        ErrorCode.ORGANIZATION_SLUG_TAKEN
      );
    }

    if (dto.organizationDomain) {
      const existingDomain = await this.repository.findOrganizationByDomain(
        dto.organizationDomain
      );
      if (existingDomain) {
        throw new ConflictError(
          'Organization domain is already registered',
          ErrorCode.ORGANIZATION_DOMAIN_TAKEN
        );
      }
    }

    const passwordHash = await this.passwords.hashPassword(dto.password);

    const defaultSettings = {
      timezone: 'UTC',
      locale: 'en-US',
      mfaRequired: false,
      sessionTimeoutMinutes: 60,
      allowUserInvites: true,
      branding: {
        primaryColor: '#4F46E5',
      },
    };

    const createdUser = await this.repository.registerOrganizationAndOwner({
      organizationName: dto.organizationName,
      organizationSlug: slug,
      organizationDomain: dto.organizationDomain,
      industry: dto.industry,
      size: dto.size,
      defaultSettings,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      passwordHash,
    });

    const userSummary = this.buildUserSummary(createdUser);
    const sessionId = crypto.randomUUID();
    const tokenFamily = crypto.randomUUID();

    const tokenPair = this.tokens.generateTokenPair({
      userId: createdUser.id,
      organizationId: createdUser.organizationId,
      email: createdUser.email,
      sessionId,
      tokenFamily,
      roles: userSummary.roles,
      permissions: userSummary.permissions,
    });

    const refreshTokenHash = this.tokens.hashToken(tokenPair.refreshToken);

    await this.repository.createSession({
      id: sessionId,
      userId: createdUser.id,
      organizationId: createdUser.organizationId,
      refreshTokenHash,
      tokenFamily,
      expiresAt: tokenPair.refreshExpiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    logger.info('Organization and Owner registered successfully', {
      userId: createdUser.id,
      organizationId: createdUser.organizationId,
      slug,
    });

    return {
      user: userSummary,
      tokens: tokenPair,
    };
  }

  public async login(dto: LoginRequestDto, metadata: RequestMetadata): Promise<AuthResponseDto> {
    const user = await this.repository.findUserByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', ErrorCode.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await this.passwords.comparePassword(
      dto.password,
      user.passwordHash
    );
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password', ErrorCode.INVALID_CREDENTIALS);
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError(
        `User account is currently ${user.status.toLowerCase()}`,
        ErrorCode.ACCOUNT_NOT_ACTIVE
      );
    }

    if (!user.organization.isActive) {
      throw new ForbiddenError(
        'Organization is currently deactivated',
        ErrorCode.ORGANIZATION_INACTIVE
      );
    }

    const userSummary = this.buildUserSummary(user);
    const sessionId = crypto.randomUUID();
    const tokenFamily = crypto.randomUUID();

    const tokenPair = this.tokens.generateTokenPair({
      userId: user.id,
      organizationId: user.organizationId,
      email: user.email,
      sessionId,
      tokenFamily,
      roles: userSummary.roles,
      permissions: userSummary.permissions,
    });

    const refreshTokenHash = this.tokens.hashToken(tokenPair.refreshToken);

    await this.repository.createSession({
      id: sessionId,
      userId: user.id,
      organizationId: user.organizationId,
      refreshTokenHash,
      tokenFamily,
      expiresAt: tokenPair.refreshExpiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    await this.repository.updateLastLogin(user.id);

    logger.info('User logged in successfully', {
      userId: user.id,
      organizationId: user.organizationId,
      sessionId,
    });

    return {
      user: userSummary,
      tokens: tokenPair,
    };
  }

  public async refreshToken(
    dto: RefreshTokenRequestDto,
    metadata: RequestMetadata
  ): Promise<AuthResponseDto> {
    const decoded = this.tokens.verifyRefreshToken(dto.refreshToken);
    const incomingTokenHash = this.tokens.hashToken(dto.refreshToken);

    const session = await this.repository.findSessionByRefreshTokenHash(incomingTokenHash);

    if (!session) {
      await this.repository.revokeTokenFamily(decoded.tokenFamily, 'UNRECOGNIZED_TOKEN_IN_FAMILY');
      throw new UnauthorizedError(
        'Invalid refresh token session',
        ErrorCode.TOKEN_INVALID
      );
    }

    // Reuse detection: if a previously rotated/revoked refresh token is presented again,
    // revoke the entire token family immediately to protect against token theft.
    if (session.isRevoked) {
      await this.repository.revokeTokenFamily(session.tokenFamily, 'REFRESH_TOKEN_REUSE_DETECTED');
      logger.warn('Refresh token reuse detected; revoked entire token family', {
        userId: session.userId,
        tokenFamily: session.tokenFamily,
        sessionId: session.id,
      });
      throw new UnauthorizedError(
        'Refresh token has already been used or revoked. All related sessions have been invalidated.',
        ErrorCode.REFRESH_TOKEN_REUSED
      );
    }

    if (session.expiresAt < new Date()) {
      await this.repository.revokeSessionById(session.id, 'EXPIRED');
      throw new UnauthorizedError('Refresh token has expired', ErrorCode.TOKEN_EXPIRED);
    }

    const { user } = session;

    if (user.status !== 'ACTIVE' || !user.organization.isActive) {
      await this.repository.revokeSessionById(session.id, 'USER_OR_ORG_INACTIVE');
      throw new ForbiddenError('Account or organization is inactive', ErrorCode.ACCOUNT_NOT_ACTIVE);
    }

    const userSummary = this.buildUserSummary(user);
    const newSessionId = crypto.randomUUID();

    const newTokenPair = this.tokens.generateTokenPair({
      userId: user.id,
      organizationId: user.organizationId,
      email: user.email,
      sessionId: newSessionId,
      tokenFamily: session.tokenFamily,
      roles: userSummary.roles,
      permissions: userSummary.permissions,
    });

    const newRefreshTokenHash = this.tokens.hashToken(newTokenPair.refreshToken);

    await this.repository.rotateSession({
      oldSessionId: session.id,
      newSessionId,
      userId: user.id,
      organizationId: user.organizationId,
      newRefreshTokenHash,
      tokenFamily: session.tokenFamily,
      expiresAt: newTokenPair.refreshExpiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    return {
      user: userSummary,
      tokens: newTokenPair,
    };
  }

  public async logout(
    userId: string,
    currentSessionId: string,
    dto: LogoutRequestDto
  ): Promise<{ revoked: boolean }> {
    if (dto.revokeAll) {
      await this.repository.revokeAllUserSessions(userId, 'USER_LOGOUT_ALL');
      logger.info('Revoked all sessions for user', { userId });
      return { revoked: true };
    }

    if (dto.refreshToken) {
      const tokenHash = this.tokens.hashToken(dto.refreshToken);
      await this.repository.revokeSessionByRefreshTokenHash(tokenHash, 'USER_LOGOUT');
    }

    await this.repository.revokeSessionById(currentSessionId, 'USER_LOGOUT');
    logger.info('User session revoked on logout', { userId, sessionId: currentSessionId });

    return { revoked: true };
  }

  public async forgotPassword(
    dto: ForgotPasswordRequestDto
  ): Promise<ForgotPasswordResponseDto> {
    const user = await this.repository.findUserByEmail(dto.email);

    if (!user || user.status !== 'ACTIVE') {
      // Return uniform structure to avoid user enumeration
      return {
        resetTokenGenerated: true,
        expiresInMinutes: env.PASSWORD_RESET_EXPIRES_MINUTES,
      };
    }

    const { rawToken, tokenHash } = this.tokens.generateRandomOpaqueToken(32);
    const expiresAt = new Date(
      Date.now() + env.PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000
    );

    await this.repository.savePasswordResetToken(user.id, tokenHash, expiresAt);

    logger.info('Password reset token generated', {
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
    });

    return {
      resetTokenGenerated: true,
      expiresInMinutes: env.PASSWORD_RESET_EXPIRES_MINUTES,
      ...(env.NODE_ENV !== 'production' ? { resetToken: rawToken } : {}),
    };
  }

  public async resetPassword(
    dto: ResetPasswordRequestDto
  ): Promise<{ passwordReset: boolean }> {
    const tokenHash = this.tokens.hashToken(dto.token);
    const user = await this.repository.findUserByResetTokenHash(tokenHash);

    if (
      !user ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt < new Date()
    ) {
      throw new BadRequestError(
        'Password reset token is invalid or has expired',
        ErrorCode.RESET_TOKEN_INVALID
      );
    }

    const newPasswordHash = await this.passwords.hashPassword(dto.newPassword);
    await this.repository.updatePasswordAndClearResetToken(user.id, newPasswordHash);

    logger.info('User password reset completed and active sessions revoked', {
      userId: user.id,
    });

    return { passwordReset: true };
  }

  public async acceptInvite(
    dto: AcceptInviteRequestDto,
    metadata: RequestMetadata
  ): Promise<AuthResponseDto> {
    const inviteTokenHash = this.tokens.hashToken(dto.inviteToken);
    const user = await this.repository.findUserByInviteTokenHash(inviteTokenHash);

    if (
      !user ||
      user.status !== 'INVITED' ||
      !user.inviteExpiresAt ||
      user.inviteExpiresAt < new Date()
    ) {
      throw new BadRequestError(
        'Invitation token is invalid or has expired',
        ErrorCode.INVITE_TOKEN_INVALID
      );
    }

    const passwordHash = await this.passwords.hashPassword(dto.password);
    const activatedUser = await this.repository.activateInvitedUser({
      userId: user.id,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });

    const userSummary = this.buildUserSummary(activatedUser);
    const sessionId = crypto.randomUUID();
    const tokenFamily = crypto.randomUUID();

    const tokenPair = this.tokens.generateTokenPair({
      userId: activatedUser.id,
      organizationId: activatedUser.organizationId,
      email: activatedUser.email,
      sessionId,
      tokenFamily,
      roles: userSummary.roles,
      permissions: userSummary.permissions,
    });

    const refreshTokenHash = this.tokens.hashToken(tokenPair.refreshToken);

    await this.repository.createSession({
      id: sessionId,
      userId: activatedUser.id,
      organizationId: activatedUser.organizationId,
      refreshTokenHash,
      tokenFamily,
      expiresAt: tokenPair.refreshExpiresAt,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    logger.info('Invited user accepted invitation and activated account', {
      userId: activatedUser.id,
      organizationId: activatedUser.organizationId,
    });

    return {
      user: userSummary,
      tokens: tokenPair,
    };
  }

  public async getCurrentUser(userId: string): Promise<AuthenticatedUserSummary> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw new NotFoundError('Authenticated user not found', ErrorCode.USER_NOT_FOUND);
    }

    return this.buildUserSummary(user);
  }
}

export const authService = new AuthService();

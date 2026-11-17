import crypto from 'crypto';
import { env } from '../../config/env';
import { jwtService, JwtService } from '../../core/auth/jwt.service';
import { passwordService, PasswordService } from '../../core/auth/password.service';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import { SystemRole } from '../../core/rbac/rbac.constants';
import {
  UsersRepository,
  usersRepository,
  UserWithRolePermissions,
} from './users.repository';
import {
  AssignUserRolesDto,
  CreateUserDto,
  InviteUserDto,
  InviteUserResponseDto,
  ListUsersQueryDto,
  PaginatedUsersResponseDto,
  UpdateUserDto,
  UserResponseDto,
} from './users.types';

export class UsersService {
  constructor(
    private readonly repository: UsersRepository = usersRepository,
    private readonly passwords: PasswordService = passwordService,
    private readonly tokens: JwtService = jwtService
  ) {}

  private mapUserResponse(user: UserWithRolePermissions): UserResponseDto {
    const roles = user.userRoles.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
    }));

    const permissionSet = new Set<string>();
    for (const ur of user.userRoles) {
      for (const rp of ur.role.rolePermissions) {
        permissionSet.add(rp.permission.name);
      }
    }

    return {
      id: user.id,
      organizationId: user.organizationId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      roles,
      permissions: Array.from(permissionSet),
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private async resolveRoleIds(
    organizationId: string,
    roleNames?: string[]
  ): Promise<string[]> {
    const requestedRoles =
      roleNames && roleNames.length > 0
        ? Array.from(
            new Set(roleNames.map((r) => r.trim().toUpperCase().replace(/\s+/g, '_')))
          )
        : [SystemRole.EMPLOYEE];

    const foundRoles = await this.repository.findOrganizationRolesByNames(
      organizationId,
      requestedRoles
    );

    if (foundRoles.length !== requestedRoles.length) {
      const foundSet = new Set(foundRoles.map((r) => r.name));
      const missing = requestedRoles.filter((name) => !foundSet.has(name));
      throw new BadRequestError(
        `Role(s) not found in organization: ${missing.join(', ')}`,
        ErrorCode.ROLE_NOT_FOUND
      );
    }

    return foundRoles.map((r) => r.id);
  }

  public async listUsers(
    organizationId: string,
    query: ListUsersQueryDto
  ): Promise<PaginatedUsersResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { users, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      status: query.status,
      search: query.search,
    });

    return {
      items: users.map((u) => this.mapUserResponse(u)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  public async getUserById(
    organizationId: string,
    userId: string
  ): Promise<UserResponseDto> {
    const user = await this.repository.findByIdAndOrganization(userId, organizationId);
    if (!user) {
      throw new NotFoundError('User not found in organization', ErrorCode.USER_NOT_FOUND);
    }

    return this.mapUserResponse(user);
  }

  public async inviteUser(
    organizationId: string,
    actorUserId: string,
    dto: InviteUserDto
  ): Promise<InviteUserResponseDto> {
    const existingEmail = await this.repository.findByEmail(dto.email);
    if (existingEmail) {
      throw new ConflictError(
        'A user with this email address already exists',
        ErrorCode.EMAIL_ALREADY_EXISTS
      );
    }

    const roleIds = await this.resolveRoleIds(organizationId, dto.roles);

    const { rawToken, tokenHash } = this.tokens.generateRandomOpaqueToken(32);
    const inviteExpiresAt = new Date(
      Date.now() + env.INVITE_TOKEN_EXPIRES_HOURS * 60 * 60 * 1000
    );

    const placeholderPasswordHash = await this.passwords.hashPassword(
      crypto.randomBytes(24).toString('hex')
    );

    const createdUser = await this.repository.createInvitedUser({
      organizationId,
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      placeholderPasswordHash,
      inviteTokenHash: tokenHash,
      inviteExpiresAt,
      invitedById: actorUserId,
      roleIds,
    });

    logger.info('Invited user to organization', {
      organizationId,
      invitedUserId: createdUser.id,
      invitedBy: actorUserId,
      roles: dto.roles ?? [SystemRole.EMPLOYEE],
    });

    return {
      user: this.mapUserResponse(createdUser),
      inviteExpiresAt,
      ...(env.NODE_ENV !== 'production' ? { inviteToken: rawToken } : {}),
    };
  }

  public async createUser(
    organizationId: string,
    actorUserId: string,
    dto: CreateUserDto
  ): Promise<UserResponseDto> {
    const existingEmail = await this.repository.findByEmail(dto.email);
    if (existingEmail) {
      throw new ConflictError(
        'A user with this email address already exists',
        ErrorCode.EMAIL_ALREADY_EXISTS
      );
    }

    const roleIds = await this.resolveRoleIds(organizationId, dto.roles);
    const passwordHash = await this.passwords.hashPassword(dto.password);

    const createdUser = await this.repository.createActiveUser({
      organizationId,
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      passwordHash,
      createdById: actorUserId,
      roleIds,
    });

    logger.info('Created active user in organization', {
      organizationId,
      userId: createdUser.id,
      createdBy: actorUserId,
    });

    return this.mapUserResponse(createdUser);
  }

  public async updateUser(
    organizationId: string,
    actorUserId: string,
    userId: string,
    dto: UpdateUserDto
  ): Promise<UserResponseDto> {
    const targetUser = await this.repository.findByIdAndOrganization(
      userId,
      organizationId
    );
    if (!targetUser) {
      throw new NotFoundError('User not found in organization', ErrorCode.USER_NOT_FOUND);
    }

    if (
      userId === actorUserId &&
      dto.status &&
      dto.status !== 'ACTIVE'
    ) {
      throw new BadRequestError(
        'You cannot suspend or deactivate your own account',
        ErrorCode.BAD_REQUEST
      );
    }

    const updatedUser = await this.repository.updateUser(userId, {
      ...(dto.firstName !== undefined ? { firstName: dto.firstName } : {}),
      ...(dto.lastName !== undefined ? { lastName: dto.lastName } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });

    logger.info('Updated user in organization', {
      organizationId,
      userId,
      updatedBy: actorUserId,
    });

    return this.mapUserResponse(updatedUser);
  }

  public async assignUserRoles(
    organizationId: string,
    actorUserId: string,
    userId: string,
    dto: AssignUserRolesDto
  ): Promise<UserResponseDto> {
    const targetUser = await this.repository.findByIdAndOrganization(
      userId,
      organizationId
    );
    if (!targetUser) {
      throw new NotFoundError('User not found in organization', ErrorCode.USER_NOT_FOUND);
    }

    const roleIds = await this.resolveRoleIds(organizationId, dto.roles);

    const updatedUser = await this.repository.setUserRoles({
      userId,
      roleIds,
      assignedBy: actorUserId,
    });

    logger.info('Assigned roles to user', {
      organizationId,
      userId,
      assignedBy: actorUserId,
      roles: dto.roles,
    });

    return this.mapUserResponse(updatedUser);
  }

  public async deleteUser(
    organizationId: string,
    actorUserId: string,
    userId: string
  ): Promise<{ deleted: boolean }> {
    if (userId === actorUserId) {
      throw new BadRequestError(
        'You cannot delete your own user account',
        ErrorCode.BAD_REQUEST
      );
    }

    const targetUser = await this.repository.findByIdAndOrganization(
      userId,
      organizationId
    );
    if (!targetUser) {
      throw new NotFoundError('User not found in organization', ErrorCode.USER_NOT_FOUND);
    }

    const isOwner = targetUser.userRoles.some(
      (ur) => ur.role.name === SystemRole.ORGANIZATION_OWNER
    );
    if (isOwner) {
      throw new ForbiddenError(
        'Organization Owner accounts cannot be deleted directly',
        ErrorCode.FORBIDDEN
      );
    }

    await this.repository.deleteUser(userId);

    logger.info('Deleted user from organization', {
      organizationId,
      deletedUserId: userId,
      deletedBy: actorUserId,
    });

    return { deleted: true };
  }
}

export const usersService = new UsersService();

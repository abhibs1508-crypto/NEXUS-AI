import { Prisma, UserSession } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_TEMPLATES,
  SystemRole,
} from '../../core/rbac/rbac.constants';
import { DEFAULT_FEATURE_FLAGS } from '../features/features.constants';

export type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    organization: true;
    userRoles: {
      include: {
        role: {
          include: {
            rolePermissions: {
              include: {
                permission: true;
              };
            };
          };
        };
      };
    };
  };
}>;

export type SessionWithUserRelations = Prisma.UserSessionGetPayload<{
  include: {
    user: {
      include: {
        organization: true;
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true;
                  };
                };
              };
            };
          };
        };
      };
    };
  };
}>;

const userWithRelationsInclude = {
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
} satisfies Prisma.UserInclude;

export class AuthRepository {
  public async findUserByEmail(email: string): Promise<UserWithRelations | null> {
    return prisma.user.findUnique({
      where: { email },
      include: userWithRelationsInclude,
    });
  }

  public async findUserById(userId: string): Promise<UserWithRelations | null> {
    return prisma.user.findUnique({
      where: { id: userId },
      include: userWithRelationsInclude,
    });
  }

  public async findOrganizationBySlug(slug: string): Promise<{ id: string } | null> {
    return prisma.organization.findUnique({
      where: { slug },
      select: { id: true },
    });
  }

  public async findOrganizationByDomain(domain: string): Promise<{ id: string } | null> {
    return prisma.organization.findUnique({
      where: { domain },
      select: { id: true },
    });
  }

  public async registerOrganizationAndOwner(params: {
    organizationName: string;
    organizationSlug: string;
    organizationDomain?: string;
    industry?: string;
    size?: string;
    defaultSettings: Prisma.InputJsonValue;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserWithRelations> {
    return prisma.$transaction(
      async (tx) => {
        // 1. Ensure system permissions exist in the permissions catalog (batch insert)
        await tx.permission.createMany({
          data: ALL_PERMISSIONS.map((permDef) => ({
            name: permDef.name,
            module: permDef.module,
            action: permDef.action,
            description: permDef.description,
          })),
          skipDuplicates: true,
        });

        const allPermissions = await tx.permission.findMany();
        const permissionMap = new Map<string, string>(
          allPermissions.map((p) => [p.name, p.id])
        );

      // 2. Create the Organization
      const organization = await tx.organization.create({
        data: {
          name: params.organizationName,
          slug: params.organizationSlug,
          domain: params.organizationDomain,
          industry: params.industry,
          size: params.size,
          settings: params.defaultSettings,
          isActive: true,
        },
      });

      // 2b. Provision default organization_settings & organization_features
      await tx.organizationSetting.create({
        data: {
          organizationId: organization.id,
          timezone: 'UTC',
          dateFormat: 'YYYY-MM-DD',
          currency: 'USD',
          language: 'en',
          theme: 'light',
        },
      });

      await tx.organizationFeature.createMany({
        data: DEFAULT_FEATURE_FLAGS.map((featureDef) => ({
          organizationId: organization.id,
          featureKey: featureDef.featureKey,
          isEnabled: featureDef.defaultEnabled,
        })),
        skipDuplicates: true,
      });

      // 3. Provision default system roles & role_permissions for this organization
      let ownerRoleId = '';

      for (const roleTemplate of DEFAULT_ROLE_TEMPLATES) {
        const createdRole = await tx.role.create({
          data: {
            organizationId: organization.id,
            name: roleTemplate.name,
            description: roleTemplate.description,
            isSystem: roleTemplate.isSystem,
          },
        });

        if (roleTemplate.name === SystemRole.ORGANIZATION_OWNER) {
          ownerRoleId = createdRole.id;
        }

        const rolePermissionData: { roleId: string; permissionId: string }[] = [];
        for (const permName of roleTemplate.permissions) {
          const permId = permissionMap.get(permName);
          if (permId) {
            rolePermissionData.push({
              roleId: createdRole.id,
              permissionId: permId,
            });
          }
        }

        if (rolePermissionData.length > 0) {
          await tx.rolePermission.createMany({
            data: rolePermissionData,
            skipDuplicates: true,
          });
        }
      }

      // 4. Create the First User
      const createdUser = await tx.user.create({
        data: {
          organizationId: organization.id,
          email: params.email,
          passwordHash: params.passwordHash,
          firstName: params.firstName,
          lastName: params.lastName,
          status: 'ACTIVE',
          lastLoginAt: new Date(),
        },
      });

      // 5. Automatically Assign ORGANIZATION_OWNER Role
      await tx.userRole.create({
        data: {
          userId: createdUser.id,
          roleId: ownerRoleId,
          assignedBy: createdUser.id,
        },
      });

      return tx.user.findUniqueOrThrow({
        where: { id: createdUser.id },
        include: userWithRelationsInclude,
      });
    }, {
      maxWait: 10000,
      timeout: 30000,
    });
  }

  public async createSession(params: {
    id: string;
    userId: string;
    organizationId: string;
    refreshTokenHash: string;
    tokenFamily: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<UserSession> {
    return prisma.userSession.create({
      data: {
        id: params.id,
        userId: params.userId,
        organizationId: params.organizationId,
        refreshTokenHash: params.refreshTokenHash,
        tokenFamily: params.tokenFamily,
        expiresAt: params.expiresAt,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  }

  public async updateLastLogin(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }

  public async findSessionByRefreshTokenHash(
    refreshTokenHash: string
  ): Promise<SessionWithUserRelations | null> {
    return prisma.userSession.findUnique({
      where: { refreshTokenHash },
      include: {
        user: {
          include: userWithRelationsInclude,
        },
      },
    });
  }

  public async findSessionById(sessionId: string): Promise<UserSession | null> {
    return prisma.userSession.findUnique({
      where: { id: sessionId },
    });
  }

  public async rotateSession(params: {
    oldSessionId: string;
    newSessionId: string;
    userId: string;
    organizationId: string;
    newRefreshTokenHash: string;
    tokenFamily: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<UserSession> {
    return prisma.$transaction(async (tx) => {
      await tx.userSession.update({
        where: { id: params.oldSessionId },
        data: {
          isRevoked: true,
          revokedAt: new Date(),
          revokedReason: 'TOKEN_ROTATED',
          replacedBySessionId: params.newSessionId,
        },
      });

      return tx.userSession.create({
        data: {
          id: params.newSessionId,
          userId: params.userId,
          organizationId: params.organizationId,
          refreshTokenHash: params.newRefreshTokenHash,
          tokenFamily: params.tokenFamily,
          expiresAt: params.expiresAt,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
        },
      });
    });
  }

  public async revokeTokenFamily(tokenFamily: string, reason: string): Promise<void> {
    await prisma.userSession.updateMany({
      where: {
        tokenFamily,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    });
  }

  public async revokeSessionById(sessionId: string, reason: string): Promise<void> {
    await prisma.userSession.updateMany({
      where: {
        id: sessionId,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    });
  }

  public async revokeSessionByRefreshTokenHash(
    refreshTokenHash: string,
    reason: string
  ): Promise<void> {
    await prisma.userSession.updateMany({
      where: {
        refreshTokenHash,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    });
  }

  public async revokeAllUserSessions(userId: string, reason: string): Promise<void> {
    await prisma.userSession.updateMany({
      where: {
        userId,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    });
  }

  public async savePasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    });
  }

  public async findUserByResetTokenHash(tokenHash: string): Promise<UserWithRelations | null> {
    return prisma.user.findUnique({
      where: { passwordResetTokenHash: tokenHash },
      include: userWithRelationsInclude,
    });
  }

  public async updatePasswordAndClearResetToken(
    userId: string,
    passwordHash: string
  ): Promise<void> {
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          passwordHash,
          passwordResetTokenHash: null,
          passwordResetExpiresAt: null,
        },
      }),
      prisma.userSession.updateMany({
        where: {
          userId,
          isRevoked: false,
        },
        data: {
          isRevoked: true,
          revokedAt: new Date(),
          revokedReason: 'PASSWORD_RESET',
        },
      }),
    ]);
  }

  public async findUserByInviteTokenHash(
    inviteTokenHash: string
  ): Promise<UserWithRelations | null> {
    return prisma.user.findUnique({
      where: { inviteTokenHash },
      include: userWithRelationsInclude,
    });
  }

  public async activateInvitedUser(params: {
    userId: string;
    passwordHash: string;
    firstName?: string;
    lastName?: string;
  }): Promise<UserWithRelations> {
    return prisma.user.update({
      where: { id: params.userId },
      data: {
        passwordHash: params.passwordHash,
        ...(params.firstName ? { firstName: params.firstName } : {}),
        ...(params.lastName ? { lastName: params.lastName } : {}),
        status: 'ACTIVE',
        inviteTokenHash: null,
        inviteExpiresAt: null,
        lastLoginAt: new Date(),
      },
      include: userWithRelationsInclude,
    });
  }
}

export const authRepository = new AuthRepository();

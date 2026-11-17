import { Prisma, Role, UserStatus } from '@prisma/client';
import { prisma } from '../../config/database';

export type UserWithRolePermissions = Prisma.UserGetPayload<{
  include: {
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

const userInclude = {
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

export class UsersRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    status?: UserStatus;
    search?: string;
  }): Promise<{ users: UserWithRolePermissions[]; total: number }> {
    const where: Prisma.UserWhereInput = {
      organizationId: params.organizationId,
      ...(params.status ? { status: params.status } : {}),
      ...(params.search
        ? {
            OR: [
              { email: { contains: params.search } },
              { firstName: { contains: params.search } },
              { lastName: { contains: params.search } },
            ],
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        include: userInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total };
  }

  public async findByIdAndOrganization(
    userId: string,
    organizationId: string
  ): Promise<UserWithRolePermissions | null> {
    return prisma.user.findFirst({
      where: {
        id: userId,
        organizationId,
      },
      include: userInclude,
    });
  }

  public async findByEmail(email: string): Promise<{ id: string } | null> {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
  }

  public async findOrganizationRolesByNames(
    organizationId: string,
    roleNames: string[]
  ): Promise<Role[]> {
    return prisma.role.findMany({
      where: {
        organizationId,
        name: {
          in: roleNames,
        },
      },
    });
  }

  public async createInvitedUser(params: {
    organizationId: string;
    email: string;
    firstName: string;
    lastName: string;
    placeholderPasswordHash: string;
    inviteTokenHash: string;
    inviteExpiresAt: Date;
    invitedById: string;
    roleIds: string[];
  }): Promise<UserWithRolePermissions> {
    return prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          organizationId: params.organizationId,
          email: params.email,
          firstName: params.firstName,
          lastName: params.lastName,
          passwordHash: params.placeholderPasswordHash,
          status: 'INVITED',
          inviteTokenHash: params.inviteTokenHash,
          inviteExpiresAt: params.inviteExpiresAt,
          invitedById: params.invitedById,
        },
      });

      if (params.roleIds.length > 0) {
        await tx.userRole.createMany({
          data: params.roleIds.map((roleId) => ({
            userId: createdUser.id,
            roleId,
            assignedBy: params.invitedById,
          })),
          skipDuplicates: true,
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: createdUser.id },
        include: userInclude,
      });
    });
  }

  public async createActiveUser(params: {
    organizationId: string;
    email: string;
    firstName: string;
    lastName: string;
    passwordHash: string;
    createdById: string;
    roleIds: string[];
  }): Promise<UserWithRolePermissions> {
    return prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          organizationId: params.organizationId,
          email: params.email,
          firstName: params.firstName,
          lastName: params.lastName,
          passwordHash: params.passwordHash,
          status: 'ACTIVE',
        },
      });

      if (params.roleIds.length > 0) {
        await tx.userRole.createMany({
          data: params.roleIds.map((roleId) => ({
            userId: createdUser.id,
            roleId,
            assignedBy: params.createdById,
          })),
          skipDuplicates: true,
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: createdUser.id },
        include: userInclude,
      });
    });
  }

  public async updateUser(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      status?: UserStatus;
    }
  ): Promise<UserWithRolePermissions> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data,
        include: userInclude,
      });

      if (data.status && data.status !== 'ACTIVE') {
        await tx.userSession.updateMany({
          where: {
            userId,
            isRevoked: false,
          },
          data: {
            isRevoked: true,
            revokedAt: new Date(),
            revokedReason: `USER_STATUS_${data.status}`,
          },
        });
      }

      return updated;
    });
  }

  public async setUserRoles(params: {
    userId: string;
    roleIds: string[];
    assignedBy: string;
  }): Promise<UserWithRolePermissions> {
    return prisma.$transaction(async (tx) => {
      await tx.userRole.deleteMany({
        where: { userId: params.userId },
      });

      await tx.userRole.createMany({
        data: params.roleIds.map((roleId) => ({
          userId: params.userId,
          roleId,
          assignedBy: params.assignedBy,
        })),
        skipDuplicates: true,
      });

      return tx.user.findUniqueOrThrow({
        where: { id: params.userId },
        include: userInclude,
      });
    });
  }

  public async deleteUser(userId: string): Promise<void> {
    await prisma.user.delete({
      where: { id: userId },
    });
  }
}

export const usersRepository = new UsersRepository();

import { Permission, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type RoleWithPermissionsAndCounts = Prisma.RoleGetPayload<{
  include: {
    rolePermissions: {
      include: {
        permission: true;
      };
    };
    _count: {
      select: {
        userRoles: true;
      };
    };
  };
}>;

const roleInclude = {
  rolePermissions: {
    include: {
      permission: true,
    },
  },
  _count: {
    select: {
      userRoles: true,
    },
  },
} satisfies Prisma.RoleInclude;

export class RolesRepository {
  public async findAllByOrganization(
    organizationId: string
  ): Promise<RoleWithPermissionsAndCounts[]> {
    return prisma.role.findMany({
      where: { organizationId },
      include: roleInclude,
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
    });
  }

  public async findByIdAndOrganization(
    roleId: string,
    organizationId: string
  ): Promise<RoleWithPermissionsAndCounts | null> {
    return prisma.role.findFirst({
      where: {
        id: roleId,
        organizationId,
      },
      include: roleInclude,
    });
  }

  public async findByNameAndOrganization(
    name: string,
    organizationId: string
  ): Promise<RoleWithPermissionsAndCounts | null> {
    return prisma.role.findUnique({
      where: {
        organizationId_name: {
          organizationId,
          name,
        },
      },
      include: roleInclude,
    });
  }

  public async findAllPermissions(): Promise<Permission[]> {
    return prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
    });
  }

  public async findPermissionsByNames(names: string[]): Promise<Permission[]> {
    return prisma.permission.findMany({
      where: {
        name: {
          in: names,
        },
      },
    });
  }

  public async createRole(params: {
    organizationId: string;
    name: string;
    description?: string;
    permissionIds: string[];
  }): Promise<RoleWithPermissionsAndCounts> {
    return prisma.$transaction(async (tx) => {
      const createdRole = await tx.role.create({
        data: {
          organizationId: params.organizationId,
          name: params.name,
          description: params.description,
          isSystem: false,
        },
      });

      if (params.permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: params.permissionIds.map((permissionId) => ({
            roleId: createdRole.id,
            permissionId,
          })),
          skipDuplicates: true,
        });
      }

      return tx.role.findUniqueOrThrow({
        where: { id: createdRole.id },
        include: roleInclude,
      });
    });
  }

  public async updateRole(
    roleId: string,
    data: { name?: string; description?: string | null }
  ): Promise<RoleWithPermissionsAndCounts> {
    return prisma.role.update({
      where: { id: roleId },
      data,
      include: roleInclude,
    });
  }

  public async deleteRole(roleId: string): Promise<void> {
    await prisma.role.delete({
      where: { id: roleId },
    });
  }

  public async setRolePermissions(
    roleId: string,
    permissionIds: string[]
  ): Promise<RoleWithPermissionsAndCounts> {
    return prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({
        where: { roleId },
      });

      if (permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: permissionIds.map((permissionId) => ({
            roleId,
            permissionId,
          })),
          skipDuplicates: true,
        });
      }

      return tx.role.findUniqueOrThrow({
        where: { id: roleId },
        include: roleInclude,
      });
    });
  }
}

export const rolesRepository = new RolesRepository();

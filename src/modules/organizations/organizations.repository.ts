import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_TEMPLATES,
} from '../../core/rbac/rbac.constants';
import { DEFAULT_FEATURE_FLAGS } from '../features/features.constants';

export type OrganizationWithCounts = Prisma.OrganizationGetPayload<{
  include: {
    _count: {
      select: {
        users: true;
        roles: true;
      };
    };
  };
}>;

const organizationWithCountsInclude = {
  _count: {
    select: {
      users: true,
      roles: true,
    },
  },
} satisfies Prisma.OrganizationInclude;

export class OrganizationsRepository {
  public async findById(organizationId: string): Promise<OrganizationWithCounts | null> {
    return prisma.organization.findUnique({
      where: { id: organizationId },
      include: organizationWithCountsInclude,
    });
  }

  public async findBySlug(slug: string): Promise<OrganizationWithCounts | null> {
    return prisma.organization.findUnique({
      where: { slug },
      include: organizationWithCountsInclude,
    });
  }

  public async findByDomain(domain: string): Promise<OrganizationWithCounts | null> {
    return prisma.organization.findUnique({
      where: { domain },
      include: organizationWithCountsInclude,
    });
  }

  public async createOrganizationWithDefaultRoles(params: {
    name: string;
    slug: string;
    domain?: string;
    industry?: string;
    size?: string;
    logoUrl?: string;
    settings: Prisma.InputJsonValue;
  }): Promise<OrganizationWithCounts> {
    return prisma.$transaction(async (tx) => {
      for (const permDef of ALL_PERMISSIONS) {
        await tx.permission.upsert({
          where: { name: permDef.name },
          update: {
            module: permDef.module,
            action: permDef.action,
            description: permDef.description,
          },
          create: {
            name: permDef.name,
            module: permDef.module,
            action: permDef.action,
            description: permDef.description,
          },
        });
      }

      const allPermissions = await tx.permission.findMany();
      const permissionMap = new Map<string, string>(
        allPermissions.map((p) => [p.name, p.id])
      );

      const organization = await tx.organization.create({
        data: {
          name: params.name,
          slug: params.slug,
          domain: params.domain,
          industry: params.industry,
          size: params.size,
          logoUrl: params.logoUrl,
          settings: params.settings,
          isActive: true,
        },
      });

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

      for (const roleTemplate of DEFAULT_ROLE_TEMPLATES) {
        const createdRole = await tx.role.create({
          data: {
            organizationId: organization.id,
            name: roleTemplate.name,
            description: roleTemplate.description,
            isSystem: roleTemplate.isSystem,
          },
        });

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

      return tx.organization.findUniqueOrThrow({
        where: { id: organization.id },
        include: organizationWithCountsInclude,
      });
    });
  }

  public async updateOrganization(
    organizationId: string,
    data: Prisma.OrganizationUpdateInput
  ): Promise<OrganizationWithCounts> {
    return prisma.organization.update({
      where: { id: organizationId },
      data,
      include: organizationWithCountsInclude,
    });
  }

  public async updateSettings(
    organizationId: string,
    settings: Prisma.InputJsonValue
  ): Promise<OrganizationWithCounts> {
    return prisma.organization.update({
      where: { id: organizationId },
      data: { settings },
      include: organizationWithCountsInclude,
    });
  }
}

export const organizationsRepository = new OrganizationsRepository();

import { OrganizationFeature } from '@prisma/client';
import { prisma } from '../../config/database';
import { DEFAULT_FEATURE_FLAGS } from './features.constants';

export class FeaturesRepository {
  public async findAllByOrganization(
    organizationId: string
  ): Promise<OrganizationFeature[]> {
    return prisma.organizationFeature.findMany({
      where: { organizationId },
      orderBy: { featureKey: 'asc' },
    });
  }

  public async findByOrganizationAndKey(
    organizationId: string,
    featureKey: string
  ): Promise<OrganizationFeature | null> {
    return prisma.organizationFeature.findUnique({
      where: {
        organizationId_featureKey: {
          organizationId,
          featureKey,
        },
      },
    });
  }

  public async ensureDefaultFeaturesForOrganization(
    organizationId: string
  ): Promise<OrganizationFeature[]> {
    await prisma.organizationFeature.createMany({
      data: DEFAULT_FEATURE_FLAGS.map((def) => ({
        organizationId,
        featureKey: def.featureKey,
        isEnabled: def.defaultEnabled,
      })),
      skipDuplicates: true,
    });

    return this.findAllByOrganization(organizationId);
  }

  public async upsertFeatureFlag(
    organizationId: string,
    featureKey: string,
    isEnabled: boolean
  ): Promise<OrganizationFeature> {
    return prisma.organizationFeature.upsert({
      where: {
        organizationId_featureKey: {
          organizationId,
          featureKey,
        },
      },
      update: { isEnabled },
      create: {
        organizationId,
        featureKey,
        isEnabled,
      },
    });
  }

  public async bulkUpsertFeatureFlags(
    organizationId: string,
    updates: { featureKey: string; isEnabled: boolean }[]
  ): Promise<OrganizationFeature[]> {
    await prisma.$transaction(
      updates.map((u) =>
        prisma.organizationFeature.upsert({
          where: {
            organizationId_featureKey: {
              organizationId,
              featureKey: u.featureKey,
            },
          },
          update: { isEnabled: u.isEnabled },
          create: {
            organizationId,
            featureKey: u.featureKey,
            isEnabled: u.isEnabled,
          },
        })
      )
    );

    return this.findAllByOrganization(organizationId);
  }
}

export const featuresRepository = new FeaturesRepository();

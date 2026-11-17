import { OrganizationFeature } from '@prisma/client';
import { ForbiddenError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import { DEFAULT_FEATURE_FLAGS, FeatureFlagKeyName } from './features.constants';
import { FeaturesRepository, featuresRepository } from './features.repository';
import {
  BulkUpdateFeatureFlagsDto,
  OrganizationFeatureResponseDto,
  ToggleFeatureFlagDto,
} from './features.types';

const descriptionMap = new Map<string, string>(
  DEFAULT_FEATURE_FLAGS.map((d) => [d.featureKey, d.description])
);

export class FeaturesService {
  constructor(private readonly repository: FeaturesRepository = featuresRepository) {}

  private mapFeatureResponse(feature: OrganizationFeature): OrganizationFeatureResponseDto {
    return {
      id: feature.id,
      organizationId: feature.organizationId,
      featureKey: feature.featureKey,
      isEnabled: feature.isEnabled,
      description: descriptionMap.get(feature.featureKey),
      createdAt: feature.createdAt,
      updatedAt: feature.updatedAt,
    };
  }

  public async getOrganizationFeatures(
    organizationId: string
  ): Promise<OrganizationFeatureResponseDto[]> {
    const features =
      await this.repository.ensureDefaultFeaturesForOrganization(organizationId);
    return features.map((f) => this.mapFeatureResponse(f));
  }

  public async isFeatureEnabled(
    organizationId: string,
    featureKey: FeatureFlagKeyName | string
  ): Promise<boolean> {
    const existing = await this.repository.findByOrganizationAndKey(
      organizationId,
      featureKey
    );

    if (existing) {
      return existing.isEnabled;
    }

    await this.repository.ensureDefaultFeaturesForOrganization(organizationId);
    const provisioned = await this.repository.findByOrganizationAndKey(
      organizationId,
      featureKey
    );
    return provisioned?.isEnabled ?? false;
  }

  public async assertFeatureEnabled(
    organizationId: string,
    featureKey: FeatureFlagKeyName | string
  ): Promise<void> {
    const enabled = await this.isFeatureEnabled(organizationId, featureKey);
    if (!enabled) {
      throw new ForbiddenError(
        `${featureKey} module is not enabled.`,
        ErrorCode.FEATURE_DISABLED
      );
    }
  }

  public async toggleFeatureFlag(
    organizationId: string,
    featureKey: string,
    dto: ToggleFeatureFlagDto
  ): Promise<OrganizationFeatureResponseDto> {
    const updated = await this.repository.upsertFeatureFlag(
      organizationId,
      featureKey,
      dto.isEnabled
    );

    logger.info('Feature flag updated for organization', {
      organizationId,
      featureKey,
      isEnabled: dto.isEnabled,
    });

    return this.mapFeatureResponse(updated);
  }

  public async bulkUpdateFeatureFlags(
    organizationId: string,
    dto: BulkUpdateFeatureFlagsDto
  ): Promise<OrganizationFeatureResponseDto[]> {
    await this.repository.ensureDefaultFeaturesForOrganization(organizationId);
    const updatedList = await this.repository.bulkUpsertFeatureFlags(
      organizationId,
      dto.features
    );

    logger.info('Bulk updated feature flags for organization', {
      organizationId,
      count: dto.features.length,
    });

    return updatedList.map((f) => this.mapFeatureResponse(f));
  }
}

export const featuresService = new FeaturesService();

import { FeatureFlagKeyName } from './features.constants';

export interface OrganizationFeatureResponseDto {
  id: string;
  organizationId: string;
  featureKey: FeatureFlagKeyName | string;
  isEnabled: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ToggleFeatureFlagDto {
  isEnabled: boolean;
}

export interface BulkUpdateFeatureFlagsDto {
  features: {
    featureKey: FeatureFlagKeyName | string;
    isEnabled: boolean;
  }[];
}

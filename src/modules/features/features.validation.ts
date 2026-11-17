import { z } from 'zod';
import { FeatureFlagKey } from './features.constants';

const validFeatureKeyValues = Object.values(FeatureFlagKey) as [string, ...string[]];

export const toggleFeatureFlagSchema = z.object({
  params: z.object({
    featureKey: z.enum(validFeatureKeyValues),
  }),
  body: z.object({
    isEnabled: z.boolean({ required_error: 'isEnabled boolean is required' }),
  }),
});

export const bulkUpdateFeatureFlagsSchema = z.object({
  body: z.object({
    features: z
      .array(
        z.object({
          featureKey: z.enum(validFeatureKeyValues),
          isEnabled: z.boolean(),
        })
      )
      .min(1, 'At least one feature flag update is required'),
  }),
});

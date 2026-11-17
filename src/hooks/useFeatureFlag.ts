import { useFeatureFlagStore, FeatureFlagKeyName } from '../stores/useFeatureFlagStore';

export function useFeatureFlag(flagKey: FeatureFlagKeyName | string): boolean {
  const isEnabled = useFeatureFlagStore((state) => state.isEnabled);
  return isEnabled(flagKey);
}

export function useFeatureFlags(): Record<string, boolean> {
  return useFeatureFlagStore((state) => state.flags);
}

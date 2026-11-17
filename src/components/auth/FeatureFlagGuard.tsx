'use client';

import React from 'react';
import { useFeatureFlag } from '../../hooks/useFeatureFlag';

interface FeatureFlagGuardProps {
  flag: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const FeatureFlagGuard: React.FC<FeatureFlagGuardProps> = ({
  flag,
  fallback = null,
  children,
}) => {
  const isEnabled = useFeatureFlag(flag);

  if (!isEnabled) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

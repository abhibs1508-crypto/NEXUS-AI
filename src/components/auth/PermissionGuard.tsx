'use client';

import React from 'react';
import { usePermission, useRole } from '../../hooks/usePermission';

interface PermissionGuardProps {
  permission?: string | string[];
  role?: string | string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  role,
  requireAll = true,
  fallback = null,
  children,
}) => {
  const hasPermission = permission ? usePermission(permission, requireAll) : true;
  const hasRole = role ? useRole(role) : true;

  if (!hasPermission || !hasRole) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

// Convenient alias for declarative UI visibility controls
export const Can = PermissionGuard;

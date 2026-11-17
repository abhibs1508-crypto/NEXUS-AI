'use client';

import React from 'react';
import { useAuth } from '../../providers/AuthProvider';
import { usePermission, useRole } from '../../hooks/usePermission';
import { UnauthorizedLayout } from './UnauthorizedLayout';

interface ProtectedRouteProps {
  requiredPermission?: string | string[];
  requiredRole?: string | string[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  requiredPermission,
  requiredRole,
  children,
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const hasPermission = requiredPermission ? usePermission(requiredPermission) : true;
  const hasRole = requiredRole ? useRole(requiredRole) : true;

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--surface-canvas)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent-primary)]" />
          <p className="text-sm text-[var(--text-secondary)]">Authenticating session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }

  if (!hasPermission || !hasRole) {
    return (
      <UnauthorizedLayout
        requiredPermission={requiredPermission ? String(requiredPermission) : undefined}
      />
    );
  }

  return <>{children}</>;
};

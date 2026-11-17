'use client';

import React from 'react';
import { AppShell } from './AppShell';
import { ProtectedRoute } from '../../auth/ProtectedRoute';

export interface AuthenticatedLayoutProps {
  pathname?: string;
  onNavigate?: (href: string) => void;
  requiredPermission?: string | string[];
  requiredRole?: string | string[];
  children: React.ReactNode;
}

export const AuthenticatedLayout: React.FC<AuthenticatedLayoutProps> = ({
  pathname,
  onNavigate,
  requiredPermission,
  requiredRole,
  children,
}) => {
  return (
    <ProtectedRoute
      requiredPermission={requiredPermission}
      requiredRole={requiredRole}
    >
      <AppShell pathname={pathname} onNavigate={onNavigate}>
        {children}
      </AppShell>
    </ProtectedRoute>
  );
};

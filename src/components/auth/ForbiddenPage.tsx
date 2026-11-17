'use client';

import React from 'react';
import { ShieldX, Home, ArrowLeft, Mail, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useTenantStore } from '../../stores/useTenantStore';
import { Button } from '../shared/Button';

export interface ForbiddenPageProps {
  requiredPermission?: string;
  requiredRole?: string;
  moduleName?: string;
}

export const ForbiddenPage: React.FC<ForbiddenPageProps> = ({
  requiredPermission,
  requiredRole,
  moduleName,
}) => {
  const user = useAuthStore((state) => state.user);
  const activeTenant = useTenantStore((state) => state.activeTenant);

  return (
    <div className="flex min-h-[75vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(245,158,11,0.12)] text-[var(--color-warning)] shadow-lg shadow-[rgba(245,158,11,0.15)]">
        <ShieldX className="h-8 w-8" />
      </div>

      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 font-mono text-2xs font-semibold uppercase tracking-wider text-[var(--color-warning)] mb-3">
        HTTP 403 &bull; Insufficient Privileges
      </span>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
        Access Restricted
      </h1>

      <p className="mt-3 max-w-lg text-sm text-[var(--text-secondary)] leading-relaxed">
        You do not possess the role or explicit RBAC permission required to view or execute operations within{' '}
        <span className="font-semibold text-[var(--text-primary)]">{moduleName || 'this protected module'}</span>.
      </p>

      {/* Security Context Details */}
      <div className="mt-6 w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-left space-y-2.5 text-xs">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <span className="text-[var(--text-muted)]">Active Organization:</span>
          <span className="font-semibold text-[var(--text-primary)]">
            {activeTenant?.name || user?.organization.name || 'Unassigned Tenant'}
          </span>
        </div>

        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <span className="text-[var(--text-muted)]">Your Assigned Roles:</span>
          <div className="flex flex-wrap gap-1">
            {user?.roles && user.roles.length > 0 ? (
              user.roles.map((r) => (
                <span
                  key={r}
                  className="rounded bg-[var(--surface-panel)] border border-[var(--border-subtle)] px-2 py-0.5 text-2xs font-mono font-medium text-[var(--text-secondary)]"
                >
                  {r}
                </span>
              ))
            ) : (
              <span className="text-2xs text-[var(--text-muted)]">No roles assigned</span>
            )}
          </div>
        </div>

        {requiredPermission && (
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <span className="text-[var(--text-muted)]">Required Permission:</span>
            <span className="rounded bg-[rgba(239,68,68,0.1)] px-2 py-0.5 font-mono text-2xs font-semibold text-[var(--color-danger)]">
              {requiredPermission}
            </span>
          </div>
        )}

        {requiredRole && (
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-muted)]">Required Role:</span>
            <span className="rounded bg-[rgba(245,158,11,0.1)] px-2 py-0.5 font-mono text-2xs font-semibold text-[var(--color-warning)]">
              {requiredRole}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="outline"
          onClick={() => {
            if (typeof window !== 'undefined') window.history.back();
          }}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous Page
        </Button>

        <Button
          variant="primary"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.href = '/dashboard';
          }}
          className="shadow-md shadow-[rgba(255,107,0,0.25)]"
        >
          <Home className="mr-2 h-4 w-4" />
          Return to Dashboard
        </Button>

        <a
          href="mailto:security@nexus.ai?subject=Privilege%20Elevation%20Request"
          className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-card-hover)] transition-colors"
        >
          <Mail className="h-4 w-4 text-[var(--accent-primary)]" />
          Request Access Elevation
        </a>
      </div>

      <div className="mt-10 flex items-center gap-2 text-2xs text-[var(--text-muted)]">
        <AlertTriangle className="h-3.5 w-3.5 text-[var(--color-warning)]" />
        <span>All unauthorized access attempts are logged to the NEXUS AI Audit Gateway.</span>
      </div>
    </div>
  );
};

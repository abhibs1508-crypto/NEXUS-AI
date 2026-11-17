'use client';

import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../lib/utils';

export interface PermissionStateProps {
  title?: string;
  description?: string;
  requiredRole?: string;
  onGoBack?: () => void;
  className?: string;
}

export const PermissionState: React.FC<PermissionStateProps> = ({
  title = 'Restricted Workspace Area',
  description = 'You do not have the necessary RBAC permissions to access this workforce module.',
  requiredRole,
  onGoBack,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] my-6 max-w-md mx-auto',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-4">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight">{title}</h3>
      <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
      {requiredRole && (
        <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-2xs font-mono text-[var(--accent-primary)]">
          Required: {requiredRole}
        </div>
      )}
      {onGoBack && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onGoBack} leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
            Return to Dashboard
          </Button>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { ShieldCheck, Lock, Database, Award } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface SecurityBadgesProps {
  className?: string;
  variant?: 'compact' | 'detailed';
}

export const SecurityBadges: React.FC<SecurityBadgesProps> = ({
  className,
  variant = 'compact',
}) => {
  if (variant === 'compact') {
    return (
      <div className={cn('flex flex-wrap items-center gap-3 pt-2 text-2xs text-[var(--text-muted)]', className)}>
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-success)]" />
          SOC 2 Type II
        </span>
        <span className="text-[var(--border-subtle)]">•</span>
        <span className="flex items-center gap-1">
          <Award className="h-3.5 w-3.5 text-[var(--color-info)]" />
          ISO 27001
        </span>
        <span className="text-[var(--border-subtle)]">•</span>
        <span className="flex items-center gap-1">
          <Lock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          AES-256 GCM
        </span>
        <span className="text-[var(--border-subtle)]">•</span>
        <span className="flex items-center gap-1">
          <Database className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          Multi-Tenant RLS
        </span>
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-2 gap-3 pt-4', className)}>
      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
          SOC 2 & ISO 27001
        </div>
        <p className="mt-1 text-2xs text-[var(--text-secondary)]">
          Enterprise operational and organizational compliance certifications.
        </p>
      </div>

      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Lock className="h-4 w-4 text-[var(--accent-primary)]" />
          Zero-Trust Encryption
        </div>
        <p className="mt-1 text-2xs text-[var(--text-secondary)]">
          Data encrypted at rest with AES-256 and in transit via TLS 1.3.
        </p>
      </div>
    </div>
  );
};

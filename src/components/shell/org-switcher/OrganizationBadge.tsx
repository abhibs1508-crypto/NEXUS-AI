import React from 'react';
import { Building } from 'lucide-react';
import { OrganizationSummary } from '../../../api/types';
import { cn } from '../../../lib/utils';

export interface OrganizationBadgeProps {
  organization: OrganizationSummary;
  isActive?: boolean;
  className?: string;
}

export const OrganizationBadge: React.FC<OrganizationBadgeProps> = ({
  organization,
  isActive = false,
  className,
}) => {
  const initials = organization.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 rounded-[var(--radius-sm)] p-2 transition-colors',
        isActive
          ? 'bg-[var(--accent-subtle)] border border-[rgba(255,107,0,0.3)]'
          : 'hover:bg-[var(--surface-card)] border border-transparent',
        className
      )}
    >
      <div
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)] font-bold text-xs',
          isActive
            ? 'bg-[var(--accent-primary)] text-white'
            : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
        )}
      >
        {organization.logoUrl ? (
          <img
            src={organization.logoUrl}
            alt={organization.name}
            className="h-full w-full rounded-[var(--radius-xs)] object-cover"
          />
        ) : initials || (
          <Building className="h-3.5 w-3.5" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
            {organization.name}
          </span>
          {isActive && (
            <span className="rounded bg-[var(--accent-primary)] px-1.5 py-0.2 text-2xs font-bold text-white uppercase tracking-wider">
              Active
            </span>
          )}
        </div>
        <div className="truncate text-2xs font-mono text-[var(--text-muted)]">
          {organization.slug}
        </div>
      </div>
    </div>
  );
};

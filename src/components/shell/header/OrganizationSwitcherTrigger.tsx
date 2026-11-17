import React from 'react';
import { ChevronsUpDown, Building2 } from 'lucide-react';
import { useTenantStore } from '../../../stores/useTenantStore';
import { cn } from '../../../lib/utils';

export interface OrganizationSwitcherTriggerProps {
  onClick: () => void;
  className?: string;
}

export const OrganizationSwitcherTrigger: React.FC<OrganizationSwitcherTriggerProps> = ({
  onClick,
  className,
}) => {
  const { activeTenant } = useTenantStore();
  const orgName = activeTenant?.name || 'NEXUS Workspace';

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex h-8 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]',
        className
      )}
    >
      <Building2 className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
      <span className="max-w-[130px] sm:max-w-[180px] truncate font-semibold text-left">
        {orgName}
      </span>
      <ChevronsUpDown className="h-3 w-3 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0" />
    </button>
  );
};

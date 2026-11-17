import React from 'react';
import { Building2 } from 'lucide-react';
import { useTenantStore } from '../../../stores/useTenantStore';
import { cn } from '../../../lib/utils';

export interface SidebarWorkspaceIndicatorProps {
  isCollapsed: boolean;
  onClick?: () => void;
  className?: string;
}

export const SidebarWorkspaceIndicator: React.FC<SidebarWorkspaceIndicatorProps> = ({
  isCollapsed,
  onClick,
  className,
}) => {
  const { activeTenant } = useTenantStore();

  const orgName = activeTenant?.name || 'NEXUS Workspace';
  const orgSlug = activeTenant?.slug || 'nexus-ai';

  if (isCollapsed) {
    return (
      <div
        onClick={onClick}
        title={`${orgName} (${orgSlug})`}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-card)] text-[var(--accent-primary)] border border-[var(--border-subtle)] cursor-pointer hover:border-[var(--border-strong)] transition-colors',
          className
        )}
      >
        <Building2 className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      className={cn(
        'group flex items-center gap-3 rounded-[var(--radius-sm)] p-2 hover:bg-[var(--surface-card)] cursor-pointer transition-colors border border-transparent hover:border-[var(--border-subtle)]',
        className
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-bold text-xs border border-[rgba(255,107,0,0.3)]">
        {orgName.substring(0, 2).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="truncate text-xs font-semibold text-[var(--text-primary)] leading-tight">
          {orgName}
        </div>
        <div className="truncate text-2xs text-[var(--text-muted)] font-mono">
          {orgSlug}
        </div>
      </div>
      <span className="rounded bg-[var(--surface-card-hover)] px-1.5 py-0.5 text-2xs font-mono text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]">
        Ctrl+T
      </span>
    </div>
  );
};

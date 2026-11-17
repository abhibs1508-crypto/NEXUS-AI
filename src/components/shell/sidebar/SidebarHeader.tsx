import React from 'react';
import { SidebarCollapser } from './SidebarCollapser';
import { SidebarWorkspaceIndicator } from './SidebarWorkspaceIndicator';
import { cn } from '../../../lib/utils';

export interface SidebarHeaderProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenOrgSwitcher?: () => void;
  className?: string;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  isCollapsed,
  onToggleCollapse,
  onOpenOrgSwitcher,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col border-b border-[var(--border-subtle)] p-3 gap-2.5',
        isCollapsed ? 'items-center' : '',
        className
      )}
    >
      <div className="flex items-center justify-between w-full">
        {!isCollapsed && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--accent-primary)] font-bold text-white text-xs shadow-sm shadow-[rgba(255,107,0,0.3)]">
              NX
            </div>
            <span className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
              NEXUS <span className="text-[var(--accent-primary)]">AI</span>
            </span>
            <span className="rounded bg-[var(--surface-card)] border border-[var(--border-subtle)] px-1.5 py-0.2 text-2xs font-mono text-[var(--text-muted)]">
              v12.1
            </span>
          </div>
        )}
        <SidebarCollapser isCollapsed={isCollapsed} onToggle={onToggleCollapse} />
      </div>

      <SidebarWorkspaceIndicator
        isCollapsed={isCollapsed}
        onClick={onOpenOrgSwitcher}
      />
    </div>
  );
};

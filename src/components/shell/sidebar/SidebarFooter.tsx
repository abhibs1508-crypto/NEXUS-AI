import React from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';
import { Tooltip } from '../../shared/Tooltip';
import { useUIStore } from '../../../stores/useUIStore';
import { cn } from '../../../lib/utils';

export interface SidebarFooterProps {
  isCollapsed: boolean;
  className?: string;
}

export const SidebarFooter: React.FC<SidebarFooterProps> = ({ isCollapsed, className }) => {
  const { toggleCopilotDrawer } = useUIStore();

  return (
    <div
      className={cn(
        'border-t border-[var(--border-subtle)] p-2.5 flex flex-col gap-1',
        isCollapsed ? 'items-center' : '',
        className
      )}
    >
      {/* Quick AI Assistant Trigger */}
      {isCollapsed ? (
        <Tooltip content="Quick Copilot (Cmd+J)" side="right">
          <button
            type="button"
            onClick={() => toggleCopilotDrawer('hr')}
            aria-label="Open AI Copilot"
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--accent-primary)] hover:bg-[var(--accent-subtle)] transition-colors"
          >
            <Sparkles className="h-4 w-4" />
          </button>
        </Tooltip>
      ) : (
        <button
          type="button"
          onClick={() => toggleCopilotDrawer('hr')}
          className="flex w-full items-center justify-between rounded-[var(--radius-sm)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors"
        >
          <div className="flex items-center gap-2 text-[var(--accent-primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="text-2xs font-semibold">AI Copilot</span>
          </div>
          <span className="rounded bg-[var(--surface-card-hover)] px-1 py-0.2 text-2xs font-mono text-[var(--text-muted)]">
            Cmd+J
          </span>
        </button>
      )}

      {/* Help & Documentation */}
      {isCollapsed ? (
        <Tooltip content="Help & Support" side="right">
          <a
            href="/docs"
            aria-label="Help and Documentation"
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)] transition-colors"
          >
            <HelpCircle className="h-4 w-4" />
          </a>
        </Tooltip>
      ) : (
        <a
          href="/docs"
          className="flex items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)] transition-colors"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Support & API Docs</span>
        </a>
      )}
    </div>
  );
};

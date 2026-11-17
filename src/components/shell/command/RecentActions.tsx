import React from 'react';
import { History } from 'lucide-react';

export interface RecentActionsProps {
  searches: string[];
  onSelect: (search: string) => void;
  onClear: () => void;
}

export const RecentActions: React.FC<RecentActionsProps> = ({
  searches,
  onSelect,
  onClear,
}) => {
  if (searches.length === 0) return null;

  return (
    <div className="p-2 border-b border-[var(--border-subtle)]">
      <div className="flex items-center justify-between px-2 pb-1.5 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        <div className="flex items-center gap-1.5">
          <History className="h-3 w-3" />
          <span>Recent Searches</span>
        </div>
        <button
          onClick={onClear}
          className="text-2xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          Clear
        </button>
      </div>

      <div className="flex flex-wrap gap-1 px-1">
        {searches.map((term, index) => (
          <button
            key={index}
            onClick={() => onSelect(term)}
            className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-1 text-2xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
};

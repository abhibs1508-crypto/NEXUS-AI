import React from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface GlobalSearchInputProps {
  onClick?: () => void;
  className?: string;
}

export const GlobalSearchInput: React.FC<GlobalSearchInputProps> = ({ onClick, className }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex h-8 w-full max-w-xs sm:max-w-sm items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 text-xs text-[var(--text-muted)] hover:border-[var(--accent-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]',
        className
      )}
    >
      <div className="flex items-center gap-2">
        <SearchIcon className="h-3.5 w-3.5 group-hover:text-[var(--text-primary)] transition-colors" />
        <span className="truncate">Search commands, employees, policies...</span>
      </div>
      <kbd className="hidden sm:inline-flex rounded border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-1.5 py-0.2 text-2xs font-mono text-[var(--text-muted)]">
        Cmd K
      </kbd>
    </button>
  );
};

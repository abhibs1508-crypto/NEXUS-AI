import React from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface OrganizationSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const OrganizationSearch: React.FC<OrganizationSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search organizations by name or slug...',
  className,
}) => {
  return (
    <div className={cn('relative flex items-center w-full', className)}>
      <SearchIcon className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus
        className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-card)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:border-[var(--accent-primary)] focus-visible:outline-none"
      />
    </div>
  );
};

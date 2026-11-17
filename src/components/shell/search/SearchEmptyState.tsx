import React from 'react';
import { Search as SearchIcon } from 'lucide-react';

export interface SearchEmptyStateProps {
  query: string;
}

export const SearchEmptyState: React.FC<SearchEmptyStateProps> = ({ query }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-card)] text-[var(--text-muted)] border border-[var(--border-subtle)] mb-2.5">
        <SearchIcon className="h-4 w-4" />
      </div>
      <p className="text-xs font-semibold text-[var(--text-primary)]">
        No results found for &ldquo;{query}&rdquo;
      </p>
      <p className="mt-1 text-2xs text-[var(--text-secondary)]">
        Try checking for typos or searching across a different module category.
      </p>
    </div>
  );
};

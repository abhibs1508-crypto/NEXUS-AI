'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { SearchResultItem, navigationSearchProvider } from './searchProviders';
import { SearchResults } from './SearchResults';
import { SearchEmptyState } from './SearchEmptyState';
import { useTenantStore } from '../../../stores/useTenantStore';
import { shellObservability } from '../observability/shellObservability';

export interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (href: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { activeTenant } = useTenantStore();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
      setSelectedIndex(0);
      navigationSearchProvider
        .search('', activeTenant?.id || '')
        .then(setResults)
        .catch((err) => shellObservability.trackSearchFailure('', err));
    }
  }, [isOpen, activeTenant]);

  useEffect(() => {
    navigationSearchProvider
      .search(query, activeTenant?.id || '')
      .then((res) => {
        setResults(res);
        setSelectedIndex(0);
      })
      .catch((err) => shellObservability.trackSearchFailure(query, err));
  }, [query, activeTenant]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  const handleSelect = (item: SearchResultItem) => {
    shellObservability.track({
      category: 'search',
      action: 'search_result_selected',
      label: item.title,
      metadata: { href: item.href },
    });
    onNavigate?.(item.href);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        onKeyDown={handleKeyDown}
        className="relative z-10 w-full max-w-lg rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-panel)] shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95"
      >
        <div className="flex items-center border-b border-[var(--border-subtle)] px-3 py-2.5">
          <SearchIcon className="h-4 w-4 text-[var(--text-muted)] mr-2 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all modules, employees, documents..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] px-1.5 py-0.5 text-2xs font-mono text-[var(--text-muted)]">
              ESC
            </kbd>
          )}
        </div>

        {results.length > 0 ? (
          <SearchResults
            results={results}
            selectedIndex={selectedIndex}
            onSelect={handleSelect}
          />
        ) : (
          <SearchEmptyState query={query} />
        )}

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-3 py-1.5 text-2xs text-[var(--text-muted)] bg-[var(--surface-canvas)]">
          <span>
            Navigate <kbd className="font-mono">[↑][↓]</kbd> Select <kbd className="font-mono">[Enter]</kbd>
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};

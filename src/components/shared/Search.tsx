import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface SearchProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  debounceMs?: number;
  placeholder?: string;
  shortcut?: string;
  className?: string;
}

export const Search: React.FC<SearchProps> = ({
  value: controlledValue,
  defaultValue = '',
  onChange,
  onSearch,
  debounceMs = 300,
  placeholder = 'Search...',
  shortcut,
  className,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const searchTerm = controlledValue !== undefined ? controlledValue : internalValue;

  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch?.(searchTerm);
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [searchTerm, debounceMs, onSearch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInternalValue(val);
    onChange?.(val);
  };

  const handleClear = () => {
    setInternalValue('');
    onChange?.('');
    onSearch?.('');
  };

  return (
    <div className={cn('relative flex items-center w-full max-w-sm', className)}>
      <SearchIcon className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
      <input
        type="text"
        value={searchTerm}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn(
          'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-card)] pl-9 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors',
          'focus-visible:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-primary)]'
        )}
      />
      {searchTerm ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : shortcut ? (
        <kbd className="pointer-events-none absolute right-2.5 rounded border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-1.5 py-0.5 font-mono text-2xs text-[var(--text-muted)]">
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
};

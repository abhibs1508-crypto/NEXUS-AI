import { forwardRef } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';

export interface CommandSearchProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export const CommandSearch = forwardRef<HTMLInputElement, CommandSearchProps>(
  ({ value, onChange, onClear }, ref) => {
    return (
      <div className="flex items-center border-b border-[var(--border-subtle)] px-4 py-3">
        <SearchIcon className="mr-3 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type a command or search across employees, workflows, policies..."
          className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        {value && (
          <button
            onClick={onClear}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }
);

CommandSearch.displayName = 'CommandSearch';

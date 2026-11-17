import React from 'react';
import { ChevronRight, Compass } from 'lucide-react';
import { SearchResultItem } from './searchProviders';
import { cn } from '../../../lib/utils';

export interface SearchResultsProps {
  results: SearchResultItem[];
  selectedIndex: number;
  onSelect: (item: SearchResultItem) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  selectedIndex,
  onSelect,
}) => {
  return (
    <ul role="listbox" className="p-1 space-y-0.5 max-h-80 overflow-y-auto custom-scrollbar">
      {results.map((item, index) => {
        const isSelected = index === selectedIndex;

        return (
          <li
            key={item.id}
            role="option"
            aria-selected={isSelected}
            onClick={() => onSelect(item)}
            className={cn(
              'flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 cursor-pointer transition-colors select-none',
              isSelected
                ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-medium'
                : 'text-[var(--text-primary)] hover:bg-[var(--surface-card-hover)]'
            )}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Compass
                className={cn(
                  'h-4 w-4 shrink-0',
                  isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                )}
              />
              <div className="truncate">
                <div className="text-xs font-medium leading-tight">{item.title}</div>
                {item.subtitle && (
                  <div className="text-2xs text-[var(--text-muted)] truncate">{item.subtitle}</div>
                )}
              </div>
            </div>

            <ChevronRight
              className={cn(
                'h-3.5 w-3.5 shrink-0',
                isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
              )}
            />
          </li>
        );
      })}
    </ul>
  );
};

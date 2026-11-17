import React from 'react';
import { LucideIcon, ArrowRight } from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface CommandItem {
  id: string;
  title: string;
  category: string;
  icon: LucideIcon;
  action: () => void;
  shortcut?: string;
}

export interface CommandActionsProps {
  items: CommandItem[];
  selectedIndex: number;
  onSelect: (item: CommandItem) => void;
}

export const CommandActions: React.FC<CommandActionsProps> = ({
  items,
  selectedIndex,
  onSelect,
}) => {
  if (items.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-[var(--text-muted)]">
        No matching commands found.
      </div>
    );
  }

  // Group items by category
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  let flatIndex = 0;

  return (
    <div className="max-h-72 overflow-y-auto p-2 custom-scrollbar">
      {Object.entries(grouped).map(([category, catItems]) => (
        <div key={category} className="mb-2">
          <div className="px-2.5 py-1 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {category}
          </div>
          <div className="space-y-0.5">
            {catItems.map((item) => {
              const Icon = item.icon;
              const isSelected = flatIndex === selectedIndex;
              flatIndex++;

              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelect(item)}
                  className={cn(
                    'flex items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 cursor-pointer text-xs transition-colors select-none',
                    isSelected
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-medium'
                      : 'text-[var(--text-primary)] hover:bg-[var(--surface-card-hover)]'
                  )}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.shortcut ? (
                      <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-1.5 py-0.2 font-mono text-2xs text-[var(--text-muted)]">
                        {item.shortcut}
                      </kbd>
                    ) : (
                      <ArrowRight
                        className={cn(
                          'h-3.5 w-3.5 opacity-0 group-hover:opacity-100',
                          isSelected && 'opacity-100 text-[var(--accent-primary)]'
                        )}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

import React from 'react';
import { Star, Clock, Calendar, Bot } from 'lucide-react';

export interface FavoriteActionsProps {
  onExecute: (actionId: string) => void;
}

export const FavoriteActions: React.FC<FavoriteActionsProps> = ({ onExecute }) => {
  const favorites = [
    { id: 'fav-clock-out', label: 'Clock Out for Today', icon: Clock, shortcut: '1' },
    { id: 'fav-apply-leave', label: 'Apply for Leave', icon: Calendar, shortcut: '2' },
    { id: 'fav-ask-copilot', label: 'Ask HR Policy Copilot', icon: Bot, shortcut: '3' },
  ];

  return (
    <div className="p-2 border-b border-[var(--border-subtle)]">
      <div className="flex items-center gap-1.5 px-2 pb-1.5 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        <Star className="h-3 w-3 text-[var(--color-warning)]" />
        <span>Quick Favorites</span>
      </div>

      <div className="space-y-0.5">
        {favorites.map((fav) => {
          const Icon = fav.icon;
          return (
            <button
              key={fav.id}
              onClick={() => onExecute(fav.id)}
              className="flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-card-hover)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span>{fav.label}</span>
              </div>
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-1.5 py-0.2 font-mono text-2xs text-[var(--text-muted)]">
                {fav.shortcut}
              </kbd>
            </button>
          );
        })}
      </div>
    </div>
  );
};

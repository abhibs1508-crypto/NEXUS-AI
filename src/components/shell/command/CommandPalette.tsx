'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Users,
  Clock,
  Calendar,
  Award,
  Sparkles,
  Bot,
  Building,
  Shield,
  Folder,
  Compass,
} from 'lucide-react';
import { CommandSearch } from './CommandSearch';
import { RecentActions } from './RecentActions';
import { FavoriteActions } from './FavoriteActions';
import { CommandActions, CommandItem } from './CommandActions';
import { useCommandPaletteStore } from '../../../stores/useCommandPaletteStore';
import { useUIStore } from '../../../stores/useUIStore';
import { shellObservability } from '../observability/shellObservability';

export interface CommandPaletteProps {
  onNavigate?: (href: string) => void;
  onOpenOrgSwitcher?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  onNavigate,
  onOpenOrgSwitcher,
}) => {
  const { isOpen, query, recentSearches, close, toggle, setQuery, addRecentSearch, clearRecentSearches } =
    useCommandPaletteStore();
  const { toggleCopilotDrawer } = useUIStore();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggle();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        close();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggle, close]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const defaultCommands: CommandItem[] = useMemo(() => [
    {
      id: 'cmd-dash',
      title: 'Go to Dashboard',
      category: 'Navigation',
      icon: Compass,
      action: () => onNavigate?.('/dashboard'),
      shortcut: 'G D',
    },
    {
      id: 'cmd-emp',
      title: 'View Employee Directory',
      category: 'People',
      icon: Users,
      action: () => onNavigate?.('/people/employees'),
      shortcut: 'G E',
    },
    {
      id: 'cmd-punch',
      title: 'Attendance Clock-In / Out',
      category: 'People',
      icon: Clock,
      action: () => onNavigate?.('/people/attendance'),
    },
    {
      id: 'cmd-leave',
      title: 'Request Time Off / Leave',
      category: 'People',
      icon: Calendar,
      action: () => onNavigate?.('/people/leave'),
    },
    {
      id: 'cmd-perf',
      title: 'Performance Reviews & OKRs',
      category: 'Talent',
      icon: Award,
      action: () => onNavigate?.('/talent/performance'),
    },
    {
      id: 'cmd-rec',
      title: 'Open Recruitment ATS Pipeline',
      category: 'Talent',
      icon: Sparkles,
      action: () => onNavigate?.('/talent/recruitment'),
    },
    {
      id: 'cmd-docs',
      title: 'Enterprise Document Vault',
      category: 'Operations',
      icon: Folder,
      action: () => onNavigate?.('/operations/documents'),
    },
    {
      id: 'cmd-copilot-hr',
      title: 'Ask HR Policy Copilot',
      category: 'AI Copilots',
      icon: Bot,
      action: () => toggleCopilotDrawer('hr'),
      shortcut: 'Cmd+J',
    },
    {
      id: 'cmd-copilot-exec',
      title: 'Open Executive Copilot',
      category: 'AI Copilots',
      icon: Bot,
      action: () => toggleCopilotDrawer('executive'),
    },
    {
      id: 'cmd-org-switch',
      title: 'Switch Organization Workspace',
      category: 'System',
      icon: Building,
      action: () => onOpenOrgSwitcher?.(),
      shortcut: 'Ctrl+T',
    },
    {
      id: 'cmd-admin-users',
      title: 'Manage Users & Permissions',
      category: 'Administration',
      icon: Shield,
      action: () => onNavigate?.('/admin/users'),
    },
  ], [onNavigate, onOpenOrgSwitcher, toggleCopilotDrawer]);

  const filteredCommands = useMemo(() => {
    if (!query.trim()) return defaultCommands;
    const q = query.toLowerCase();
    return defaultCommands.filter(
      (cmd) =>
        cmd.title.toLowerCase().includes(q) ||
        cmd.category.toLowerCase().includes(q)
    );
  }, [defaultCommands, query]);

  const handleSelect = (item: CommandItem) => {
    try {
      addRecentSearch(item.title);
      shellObservability.track({
        category: 'command_palette',
        action: 'command_executed',
        label: item.title,
        metadata: { id: item.id },
      });
      item.action();
      close();
    } catch (err) {
      shellObservability.trackCommandPaletteError(item.id, err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredCommands.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredCommands.length - 1));
    } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredCommands[selectedIndex]);
    }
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
        onClick={close}
        aria-hidden="true"
      />

      <div
        onKeyDown={handleKeyDown}
        className="relative z-10 w-full max-w-xl rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-panel)] shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95"
      >
        <CommandSearch
          ref={inputRef}
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
        />

        {!query && (
          <>
            <RecentActions
              searches={recentSearches}
              onSelect={setQuery}
              onClear={clearRecentSearches}
            />
            <FavoriteActions
              onExecute={(favId) => {
                if (favId === 'fav-clock-out') onNavigate?.('/people/attendance');
                if (favId === 'fav-apply-leave') onNavigate?.('/people/leave');
                if (favId === 'fav-ask-copilot') toggleCopilotDrawer('hr');
                close();
              }}
            />
          </>
        )}

        <CommandActions
          items={filteredCommands}
          selectedIndex={selectedIndex}
          onSelect={handleSelect}
        />

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 text-2xs text-[var(--text-muted)] bg-[var(--surface-canvas)]">
          <span>
            Navigate <kbd className="font-mono">[↑][↓]</kbd> Select <kbd className="font-mono">[Enter]</kbd>
          </span>
          <span>
            <kbd className="font-mono">Cmd + K</kbd> anywhere
          </span>
        </div>
      </div>
    </div>
  );
};

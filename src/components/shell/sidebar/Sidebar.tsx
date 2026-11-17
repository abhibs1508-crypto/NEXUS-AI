'use client';

import React, { useState } from 'react';
import { Pin, ChevronRight, X } from 'lucide-react';
import { SIDEBAR_NAVIGATION } from './navigationData';
import { SidebarHeader } from './SidebarHeader';
import { SidebarGroup } from './SidebarGroup';
import { SidebarFooter } from './SidebarFooter';
import { useUIStore } from '../../../stores/useUIStore';
import { cn } from '../../../lib/utils';

export interface SidebarProps {
  currentPath?: string;
  onNavigate?: (href: string) => void;
  onOpenOrgSwitcher?: () => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath = '/dashboard',
  onNavigate,
  onOpenOrgSwitcher,
  isMobileOpen = false,
  onMobileClose,
  className,
}) => {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const [pinnedItems, setPinnedItems] = useState<string[]>([
    '/dashboard',
    '/people/employees',
    '/ai/hr-copilot',
  ]);

  const togglePin = (href: string) => {
    setPinnedItems((prev) =>
      prev.includes(href) ? prev.filter((item) => item !== href) : [...prev, href]
    );
  };

  const sidebarContent = (
    <aside
      aria-label="Application sidebar"
      className={cn(
        'flex flex-col h-full bg-[var(--surface-panel)] border-r border-[var(--border-subtle)] transition-[width] duration-200 select-none backdrop-blur-md',
        sidebarCollapsed ? 'w-[72px]' : 'w-[264px]',
        className
      )}
    >
      <SidebarHeader
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        onOpenOrgSwitcher={onOpenOrgSwitcher}
      />

      <nav
        aria-label="Main Navigation"
        className="flex-1 overflow-y-auto px-2 py-3 space-y-1.5 custom-scrollbar focus-visible:outline-none"
        tabIndex={0}
      >
        {/* Pinned Quick Workspace Access (when not collapsed) */}
        {!sidebarCollapsed && pinnedItems.length > 0 && (
          <div className="pb-2 mb-2 border-b border-[var(--border-subtle)]/60">
            <div className="flex items-center justify-between px-3 pb-1 text-3xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>Quick Access</span>
              <Pin className="h-3 w-3 text-[var(--accent-primary)]" />
            </div>
            <div className="space-y-0.5">
              {pinnedItems.map((href) => {
                const label =
                  href === '/dashboard'
                    ? 'Executive Center'
                    : href === '/people/employees'
                    ? 'Employee Directory'
                    : 'AI Workforce Copilot';
                const isActive = currentPath === href;
                return (
                  <div
                    key={href}
                    className={cn(
                      'group/pin flex items-center justify-between w-full px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors text-left',
                      isActive
                        ? 'bg-[var(--accent-surface)] text-[var(--accent-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-card-hover)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate?.(href)}
                      className="flex-1 truncate text-left"
                    >
                      {label}
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePin(href)}
                      className="opacity-0 group-hover/pin:opacity-100 p-0.5 hover:text-rose-400 transition-opacity"
                      aria-label={`Unpin ${label}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <ChevronRight className="h-3 w-3 opacity-40 group-hover/pin:hidden" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Dynamic Categorized Groups */}
        {SIDEBAR_NAVIGATION.map((group) => (
          <SidebarGroup
            key={group.id}
            group={group}
            currentPath={currentPath}
            isCollapsed={sidebarCollapsed}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <SidebarFooter isCollapsed={sidebarCollapsed} />
    </aside>
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <div className="hidden md:block h-screen shrink-0 sticky top-0 z-30">
        {sidebarContent}
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[280px] h-full shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

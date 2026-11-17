'use client';

import React, { useState } from 'react';
import { Header } from '../header/Header';
import { Sidebar } from '../sidebar/Sidebar';
import { ContentViewport } from './ContentViewport';
import { ResponsiveWorkspace } from './ResponsiveWorkspace';
import { OrganizationSwitcher } from '../org-switcher/OrganizationSwitcher';
import { NotificationDrawer } from '../notifications/NotificationDrawer';
import { SearchOverlay } from '../search/SearchOverlay';
import { CommandPalette } from '../command/CommandPalette';
import { Drawer } from '../../shared/Drawer';
import { useUIStore } from '../../../stores/useUIStore';

export interface AppShellProps {
  pathname?: string;
  onNavigate?: (href: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  pathname = '/dashboard',
  onNavigate,
  children,
}) => {
  const [isOrgSwitcherOpen, setIsOrgSwitcherOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { copilotDrawerOpen, copilotMode, toggleCopilotDrawer } = useUIStore();

  const handleNavigate = (href: string) => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    onNavigate?.(href);
  };

  return (
    <ResponsiveWorkspace>
      <div className="flex h-screen w-full overflow-hidden bg-[var(--surface-canvas)] font-sans antialiased text-[var(--text-primary)]">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentPath={pathname}
          onNavigate={handleNavigate}
          onOpenOrgSwitcher={() => setIsOrgSwitcherOpen(true)}
          isMobileOpen={isMobileMenuOpen}
          onMobileClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Right Main Column: Fixed Header + Scrollable Viewport */}
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          <Header
            pathname={pathname}
            onNavigate={handleNavigate}
            onOpenOrgSwitcher={() => setIsOrgSwitcherOpen(true)}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
            onOpenSearch={() => setIsSearchOpen(true)}
            onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />

          <ContentViewport>{children}</ContentViewport>
        </div>

        {/* Global Modals & Overlay Drawers */}
        <OrganizationSwitcher
          isOpen={isOrgSwitcherOpen}
          onClose={() => setIsOrgSwitcherOpen(false)}
          onTenantSwitched={() => handleNavigate('/dashboard')}
        />

        <NotificationDrawer
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />

        <SearchOverlay
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onNavigate={handleNavigate}
        />

        <CommandPalette
          onNavigate={handleNavigate}
          onOpenOrgSwitcher={() => setIsOrgSwitcherOpen(true)}
        />

        {/* AI Copilot Slide Drawer */}
        <Drawer
          isOpen={copilotDrawerOpen}
          onClose={() => toggleCopilotDrawer()}
          title={
            copilotMode === 'executive'
              ? 'Executive Workforce Copilot'
              : copilotMode === 'recruiter'
              ? 'Recruiter Candidate Copilot'
              : 'HR Policy & Handbook Copilot'
          }
          description="Grounded AI Assistant with Qdrant Vector Citations"
          width="w-full sm:max-w-md"
        >
          <div className="flex flex-col h-full justify-between">
            <div className="space-y-3">
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 text-xs text-[var(--text-secondary)]">
                Ask any question regarding company handbooks, leave policies, or talent strategies. Answers are grounded via Ollama & Qdrant vector retrieval.
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
              <input
                type="text"
                placeholder="Ask a question..."
                className="h-9 w-full rounded border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>
        </Drawer>
      </div>
    </ResponsiveWorkspace>
  );
};

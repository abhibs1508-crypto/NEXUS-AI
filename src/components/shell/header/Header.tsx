'use client';

import React from 'react';
import { Menu, Sparkles } from 'lucide-react';
import { OrganizationSwitcherTrigger } from './OrganizationSwitcherTrigger';
import { TopNavigation } from './TopNavigation';
import { GlobalSearchInput } from './GlobalSearchInput';
import { NotificationButton } from './NotificationButton';
import { ThemeSwitcher } from './ThemeSwitcher';
import { QuickActionsMenu } from './QuickActionsMenu';
import { UserMenu } from './UserMenu';
import { useUIStore } from '../../../stores/useUIStore';
import { Button } from '../../shared/Button';
import { cn } from '../../../lib/utils';

export interface HeaderProps {
  pathname?: string;
  onNavigate?: (href: string) => void;
  onOpenOrgSwitcher: () => void;
  onOpenNotifications: () => void;
  onOpenSearch: () => void;
  onMobileMenuToggle?: () => void;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  pathname,
  onNavigate,
  onOpenOrgSwitcher,
  onOpenNotifications,
  onOpenSearch,
  onMobileMenuToggle,
  className,
}) => {
  const { toggleCopilotDrawer, copilotDrawerOpen } = useUIStore();

  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-panel)]/90 backdrop-blur-md px-4 sm:px-6 select-none',
        className
      )}
    >
      {/* Left Zone: Mobile toggle, Org Switcher & Breadcrumbs */}
      <div className="flex items-center gap-3">
        {onMobileMenuToggle && (
          <button
            type="button"
            onClick={onMobileMenuToggle}
            aria-label="Toggle navigation menu"
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)]"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <OrganizationSwitcherTrigger onClick={onOpenOrgSwitcher} />

        <div className="hidden lg:block pl-2 border-l border-[var(--border-subtle)]">
          <TopNavigation pathname={pathname} onNavigate={onNavigate} />
        </div>
      </div>

      {/* Center Zone: Global Search Omnibox & Command Launcher */}
      <div className="hidden md:flex flex-1 items-center justify-center px-4 max-w-md mx-auto">
        <GlobalSearchInput onClick={onOpenSearch} />
      </div>

      {/* Right Zone: AI Assistant, Quick Actions, Theme, Notifications & User Menu */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* AI Assistant Direct Access Button */}
        <Button
          variant={copilotDrawerOpen ? 'glow' : 'secondary'}
          size="sm"
          onClick={() => toggleCopilotDrawer()}
          className="relative group h-8 px-2.5 gap-1.5 border-[#FF6B00]/30 hover:border-[#FF6B00]/70"
          aria-label="Open AI Workforce Copilot"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B00] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6B00]"></span>
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#FF6B00]" />
          <span className="hidden sm:inline font-medium text-xs">AI Copilot</span>
        </Button>

        <div className="hidden sm:block">
          <QuickActionsMenu onNavigate={onNavigate} />
        </div>

        <ThemeSwitcher />

        <NotificationButton onClick={onOpenNotifications} />

        <div className="pl-1 sm:pl-2 border-l border-[var(--border-subtle)]">
          <UserMenu onNavigate={onNavigate} />
        </div>
      </div>
    </header>
  );
};

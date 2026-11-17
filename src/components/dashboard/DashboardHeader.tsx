'use client';

import React from 'react';
import {
  Calendar,
  Building2,
  Search,
  Bell,
  Zap,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '../shared/Button';
import { Badge } from '../shared/Badge';
import { useAuthStore } from '../../stores/useAuthStore';
import { useTenantStore } from '../../stores/useTenantStore';
import { DashboardRoleView } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface DashboardHeaderProps {
  roleView: DashboardRoleView;
  onRoleViewChange: (view: DashboardRoleView) => void;
  onOpenQuickActions: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  roleView,
  onRoleViewChange,
  onOpenQuickActions,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const { user } = useAuthStore();
  const { activeTenant } = useTenantStore();

  // Time-aware greeting
  const getGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : 'Executive';

  const orgName = activeTenant?.name || user?.organization?.name || 'Acme Global Workforce';

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const roleViews: Array<{ id: DashboardRoleView; label: string }> = [
    { id: 'executive', label: 'Executive' },
    { id: 'hr', label: 'HR Admin' },
    { id: 'manager', label: 'Manager' },
    { id: 'employee', label: 'Employee' },
  ];

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 shadow-sm relative overflow-hidden">
      {/* Background ambient enterprise accent */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-[var(--accent-primary)]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
        {/* Left: Greeting, Organization Context, Current Date */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {getGreeting()}, {displayName}
            </span>
            <Badge variant="accent" dot>
              {activeTenant?.slug ? `${activeTenant.slug}.nexus.ai` : 'Enterprise'}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
              <Building2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {orgName} Overview
            </span>
            <span className="text-[var(--text-muted)]">&bull;</span>
            <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
              <Calendar className="h-3.5 w-3.5" />
              {formattedDate}
            </span>
          </div>
        </div>

        {/* Right: Actions, Role-View Switcher, Search & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role Perspective Selector */}
          <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-1 text-2xs font-medium">
            <span className="px-2 text-[var(--text-muted)] flex items-center gap-1">
              <SlidersHorizontal className="h-3 w-3" />
              View:
            </span>
            {roleViews.map((item) => (
              <button
                key={item.id}
                onClick={() => onRoleViewChange(item.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 transition-all',
                  roleView === item.id
                    ? 'bg-[var(--accent-primary)] text-white font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Quick Search Shortcut */}
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenSearch}
            className="h-8 gap-2 text-2xs text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-subtle)] bg-[var(--surface-panel)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search Platform</span>
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] px-1.5 py-0.5 text-3xs font-mono">
              ⌘K
            </kbd>
          </Button>

          {/* Notification Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenNotifications}
            className="h-8 w-8 p-0 border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            title="Notifications"
          >
            <Bell className="h-3.5 w-3.5" />
          </Button>

          {/* Quick Actions Trigger */}
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenQuickActions}
            className="h-8 gap-1.5 text-2xs font-semibold shadow-xs"
          >
            <Zap className="h-3.5 w-3.5" />
            Quick Actions
          </Button>
        </div>
      </div>
    </div>
  );
};

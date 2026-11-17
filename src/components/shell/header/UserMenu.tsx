'use client';

import React from 'react';
import { User, LogOut, Moon, Sun, Shield, Building } from 'lucide-react';
import { Dropdown, DropdownItem } from '../../shared/Dropdown';
import { useAuthStore } from '../../../stores/useAuthStore';
import { useUIStore } from '../../../stores/useUIStore';

export interface UserMenuProps {
  onNavigate?: (href: string) => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ onNavigate }) => {
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useUIStore();

  const userName = user ? `${user.firstName} ${user.lastName}` : 'System Administrator';
  const userEmail = user?.email || 'admin@nexusai.com';
  const userRole = user?.roles?.[0] || 'SUPER_ADMIN';
  const orgName = user?.organization?.name || 'NEXUS Global';

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const items: DropdownItem[] = [
    {
      id: 'profile-header',
      label: `${userName}`,
      icon: <User className="h-3.5 w-3.5" />,
      onClick: () => onNavigate?.('/profile'),
    },
    {
      id: 'org-info',
      label: `Tenant: ${orgName}`,
      icon: <Building className="h-3.5 w-3.5" />,
      disabled: true,
    },
    {
      id: 'role-info',
      label: `Role: ${userRole}`,
      icon: <Shield className="h-3.5 w-3.5" />,
      disabled: true,
    },
    {
      id: 'sep-1',
      label: '',
      separator: true,
    },
    {
      id: 'theme-toggle',
      label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      icon: theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-[var(--color-warning)]" /> : <Moon className="h-3.5 w-3.5" />,
      onClick: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    },
    {
      id: 'sep-2',
      label: '',
      separator: true,
    },
    {
      id: 'logout-action',
      label: 'Sign Out of NEXUS AI',
      icon: <LogOut className="h-3.5 w-3.5" />,
      danger: true,
      onClick: () => {
        logout();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      },
    },
  ];

  return (
    <Dropdown
      trigger={
        <div
          role="button"
          tabIndex={0}
          aria-label="User profile menu"
          className="flex items-center gap-2 rounded-[var(--radius-sm)] p-1 hover:bg-[var(--surface-card)] transition-colors cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-bold text-xs border border-[rgba(255,107,0,0.3)]">
            {initials}
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
              {userName}
            </span>
            <span className="text-2xs text-[var(--text-muted)] font-mono leading-tight">
              {userEmail}
            </span>
          </div>
        </div>
      }
      items={items}
      align="right"
    />
  );
};

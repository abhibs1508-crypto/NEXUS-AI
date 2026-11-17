import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { NavItemConfig } from './navigationData';
import { Tooltip } from '../../shared/Tooltip';
import { cn } from '../../../lib/utils';

export interface SidebarItemProps {
  item: NavItemConfig;
  currentPath: string;
  isCollapsed: boolean;
  onNavigate?: (href: string) => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  currentPath,
  isCollapsed,
  onNavigate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = item.icon;

  const isActive = item.href ? currentPath === item.href : false;
  const hasChildren = Boolean(item.children && item.children.length > 0);
  const isChildActive = Boolean(
    item.children?.some((child) => currentPath === child.href)
  );

  const handleClick = (e: React.MouseEvent) => {
    if (hasChildren) {
      e.preventDefault();
      setIsOpen(!isOpen);
    } else if (item.href) {
      if (onNavigate) {
        e.preventDefault();
        onNavigate(item.href);
      }
    }
  };

  const itemContent = (
    <a
      href={item.href || '#'}
      onClick={handleClick}
      aria-current={isActive || isChildActive ? 'page' : undefined}
      className={cn(
        'group flex items-center rounded-[var(--radius-sm)] text-xs font-medium transition-colors select-none',
        isCollapsed
          ? 'h-9 w-9 justify-center p-0 mx-auto'
          : 'h-8 px-2.5 gap-2.5 w-full justify-between',
        isActive || isChildActive
          ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)]'
      )}
    >
      <div className="flex items-center gap-2.5 truncate">
        <Icon
          className={cn(
            'h-4 w-4 shrink-0 transition-colors',
            isActive || isChildActive
              ? 'text-[var(--accent-primary)]'
              : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
          )}
        />
        {!isCollapsed && <span className="truncate">{item.label}</span>}
      </div>

      {!isCollapsed && (
        <div className="flex items-center gap-1.5 shrink-0">
          {item.badge !== undefined && (
            <span className="rounded-full bg-[var(--surface-card-hover)] px-1.5 py-0.2 text-2xs font-mono text-[var(--text-muted)]">
              {item.badge}
            </span>
          )}
          {hasChildren && (
            <span className="text-[var(--text-muted)]">
              {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </span>
          )}
        </div>
      )}
    </a>
  );

  return (
    <div className="w-full">
      {isCollapsed ? (
        <Tooltip content={item.label} side="right">
          {itemContent}
        </Tooltip>
      ) : (
        itemContent
      )}

      {/* Nested Child Items */}
      {!isCollapsed && hasChildren && isOpen && (
        <div className="ml-5 mt-1 pl-3 border-l border-[var(--border-subtle)] space-y-1">
          {item.children!.map((child) => {
            const isSubActive = currentPath === child.href;
            return (
              <a
                key={child.id}
                href={child.href}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(child.href);
                  }
                }}
                className={cn(
                  'flex items-center justify-between rounded-[var(--radius-xs)] px-2 py-1.5 text-2xs font-medium transition-colors',
                  isSubActive
                    ? 'text-[var(--accent-primary)] font-semibold bg-[var(--accent-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
                )}
              >
                <span>{child.label}</span>
                {child.badge && (
                  <span className="rounded bg-[var(--surface-card)] px-1 py-0.2 text-2xs font-mono text-[var(--text-muted)]">
                    {child.badge}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

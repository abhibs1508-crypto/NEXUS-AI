import React from 'react';
import { NavGroupConfig } from './navigationData';
import { SidebarItem } from './SidebarItem';
import { usePermission } from '../../../hooks/usePermission';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';
import { cn } from '../../../lib/utils';

export interface SidebarGroupProps {
  group: NavGroupConfig;
  currentPath: string;
  isCollapsed: boolean;
  onNavigate?: (href: string) => void;
  className?: string;
}

export const SidebarGroup: React.FC<SidebarGroupProps> = ({
  group,
  currentPath,
  isCollapsed,
  onNavigate,
  className,
}) => {
  // Check group-level feature flag
  const isFlagEnabled = group.requiredFeatureFlag
    ? useFeatureFlag(group.requiredFeatureFlag)
    : true;

  // Check group-level permission
  const hasGroupPerm = group.requiredPermission
    ? usePermission(group.requiredPermission)
    : true;

  if (!isFlagEnabled || !hasGroupPerm) {
    return null;
  }

  return (
    <div className={cn('py-2', className)}>
      {!isCollapsed && (
        <div className="px-3 pb-1.5 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)] select-none">
          {group.title}
        </div>
      )}

      {isCollapsed && (
        <div className="mx-auto my-1 h-[1px] w-6 bg-[var(--border-subtle)]" />
      )}

      <div className="space-y-0.5">
        {group.items.map((item) => (
          <PermissionAwareItem
            key={item.id}
            item={item}
            currentPath={currentPath}
            isCollapsed={isCollapsed}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </div>
  );
};

const PermissionAwareItem: React.FC<{
  item: NavGroupConfig['items'][0];
  currentPath: string;
  isCollapsed: boolean;
  onNavigate?: (href: string) => void;
}> = ({ item, currentPath, isCollapsed, onNavigate }) => {
  const isFlagEnabled = item.requiredFeatureFlag
    ? useFeatureFlag(item.requiredFeatureFlag)
    : true;

  const hasPerm = item.requiredPermission
    ? usePermission(item.requiredPermission)
    : true;

  if (!isFlagEnabled || !hasPerm) {
    return null;
  }

  return (
    <SidebarItem
      item={item}
      currentPath={currentPath}
      isCollapsed={isCollapsed}
      onNavigate={onNavigate}
    />
  );
};

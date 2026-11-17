'use client';

import React from 'react';
import { Breadcrumb } from '../shared/Breadcrumb';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface WorkforceModuleShellProps {
  title: string;
  description: string;
  badge?: string;
  icon?: React.ReactNode;
  breadcrumbs: { label: string; href?: string }[];
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  secondaryActions?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  }[];
  statBadges?: {
    label: string;
    value: string | number;
    color?: string;
  }[];
  children: React.ReactNode;
  className?: string;
}

export const WorkforceModuleShell: React.FC<WorkforceModuleShellProps> = ({
  title,
  description,
  badge,
  icon,
  breadcrumbs,
  primaryAction,
  secondaryActions,
  statBadges,
  children,
  className,
}) => {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Module Navigation Breadcrumb */}
      <Breadcrumb items={breadcrumbs} />

      {/* Module Hero Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md shadow-flat">
        <div className="flex items-start gap-3.5">
          {icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/25 shadow-sm">
              {icon}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
              {badge && (
                <span className="px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-[#FF6B00]/15 text-[#FFA64D] border border-[#FF6B00]/30">
                  {badge}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {description}
            </p>

            {/* Quick Stat Badges */}
            {statBadges && statBadges.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {statBadges.map((sb, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--surface-card)] border border-[var(--border-subtle)] text-2xs font-medium"
                  >
                    <span className="text-[var(--text-muted)]">{sb.label}:</span>
                    <span className={cn('font-bold font-mono', sb.color || 'text-[var(--text-primary)]')}>
                      {sb.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
          {secondaryActions?.map((sa, i) => (
            <Button
              key={i}
              variant="secondary"
              size="sm"
              onClick={sa.onClick}
              leftIcon={sa.icon}
            >
              {sa.label}
            </Button>
          ))}
          {primaryAction && (
            <Button
              variant="primary"
              size="sm"
              onClick={primaryAction.onClick}
              leftIcon={primaryAction.icon}
            >
              {primaryAction.label}
            </Button>
          )}
        </div>
      </div>

      {/* Module Content */}
      <div>{children}</div>
    </div>
  );
};

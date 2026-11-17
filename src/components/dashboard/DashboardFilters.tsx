'use client';

import React from 'react';
import { RefreshCw, Filter, Clock } from 'lucide-react';
import { Button } from '../shared/Button';
import { TimeframeFilter, DashboardRoleView } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface DashboardFiltersProps {
  timeframe: TimeframeFilter;
  onTimeframeChange: (tf: TimeframeFilter) => void;
  department: string;
  onDepartmentChange: (dept: string) => void;
  roleView: DashboardRoleView;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const DashboardFilters: React.FC<DashboardFiltersProps> = ({
  timeframe,
  onTimeframeChange,
  department,
  onDepartmentChange,
  isRefreshing,
  onRefresh,
}) => {
  const timeframes: Array<{ id: TimeframeFilter; label: string }> = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: '7 Days' },
    { id: '30d', label: '30 Days' },
    { id: 'quarter', label: 'Quarter to Date' },
    { id: 'year', label: 'Year to Date' },
  ];

  const departments = [
    { id: 'all', label: 'All Departments' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'product', label: 'Product & Design' },
    { id: 'sales', label: 'Sales & Business' },
    { id: 'cs', label: 'Customer Success' },
    { id: 'people', label: 'People & Operations' },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 border-b border-[var(--border-subtle)] text-xs">
      {/* Timeframe Button Group */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        <span className="text-[var(--text-muted)] text-2xs mr-1 font-medium hidden sm:inline flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Period:
        </span>
        <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-0.5">
          {timeframes.map((tf) => (
            <button
              key={tf.id}
              onClick={() => onTimeframeChange(tf.id)}
              className={cn(
                'rounded-md px-2.5 py-1 text-2xs font-medium transition-colors whitespace-nowrap',
                timeframe === tf.id
                  ? 'bg-[var(--surface-panel)] text-[var(--accent-primary)] font-semibold shadow-2xs border border-[var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Department Selector & Live Sync */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 text-2xs text-[var(--text-secondary)]">
          <Filter className="h-3 w-3 text-[var(--text-muted)]" />
          <select
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
            className="bg-transparent text-[var(--text-primary)] font-medium focus:outline-none cursor-pointer"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id} className="bg-[var(--surface-card)]">
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-7 text-2xs gap-1.5 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          title="Refresh analytics data"
        >
          <RefreshCw className={cn('h-3 w-3', isRefreshing && 'animate-spin text-[var(--accent-primary)]')} />
          <span className="hidden md:inline">Sync Data</span>
        </Button>
      </div>
    </div>
  );
};

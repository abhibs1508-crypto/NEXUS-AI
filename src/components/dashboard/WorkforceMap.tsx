'use client';

import React, { useState } from 'react';
import { Globe2, Building2, Layers } from 'lucide-react';
import { Card } from '../shared/Card';
import { cn } from '../../lib/utils';

export interface WorkforceMapProps {
  className?: string;
}

export const WorkforceMap: React.FC<WorkforceMapProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState<'departments' | 'hubs'>('departments');

  const departments = [
    { name: 'Core Engineering', count: 542, percentage: 43.4, color: 'bg-[#FF6B00]' },
    { name: 'Enterprise Sales', count: 284, percentage: 22.8, color: 'bg-blue-500' },
    { name: 'Product & Design', count: 178, percentage: 14.3, color: 'bg-purple-500' },
    { name: 'Customer Success', count: 134, percentage: 10.7, color: 'bg-emerald-500' },
    { name: 'Operations & HR', count: 110, percentage: 8.8, color: 'bg-amber-500' },
  ];

  const hubs = [
    { city: 'San Francisco (HQ)', region: 'North America', count: 480, status: '98% operational' },
    { city: 'London Office', region: 'EMEA', count: 290, status: '100% operational' },
    { city: 'Singapore Hub', region: 'APAC', count: 210, status: '97% operational' },
    { city: 'Bengaluru R&D', region: 'APAC', count: 180, status: '99% operational' },
    { city: 'Global Distributed', region: 'Remote', count: 88, status: '100% operational' },
  ];

  return (
    <Card className={cn('p-5 space-y-4 shadow-flat relative overflow-hidden', className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Workforce Structural Topography
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            Spatial distribution across functional departments and global corporate centers
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-0.5 bg-[var(--surface-panel)]">
          <button
            type="button"
            onClick={() => setActiveTab('departments')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 text-2xs font-medium rounded-sm transition-colors',
              activeTab === 'departments'
                ? 'bg-[var(--accent-primary)] text-white font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <Layers className="h-3 w-3" />
            Departments
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hubs')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 text-2xs font-medium rounded-sm transition-colors',
              activeTab === 'hubs'
                ? 'bg-[var(--accent-primary)] text-white font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <Globe2 className="h-3 w-3" />
            Global Hubs
          </button>
        </div>
      </div>

      {activeTab === 'departments' ? (
        <div className="space-y-4">
          {/* Multi-Segment Capacity Bar */}
          <div className="h-3 w-full rounded-full bg-[var(--surface-panel)] overflow-hidden flex gap-0.5 p-0.5 border border-[var(--border-subtle)]">
            {departments.map((dept, i) => (
              <div
                key={i}
                style={{ width: `${dept.percentage}%` }}
                className={cn('h-full rounded-sm transition-all duration-500', dept.color)}
                title={`${dept.name}: ${dept.count} (${dept.percentage}%)`}
              />
            ))}
          </div>

          {/* Department List with Detailed Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {departments.map((dept, i) => (
              <div
                key={i}
                className="p-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2.5 w-2.5 rounded-full', dept.color)} />
                    <span className="font-semibold text-[var(--text-primary)]">{dept.name}</span>
                  </div>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {dept.count}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-2xs text-[var(--text-muted)]">
                  <span>Capacity Allocation</span>
                  <span className="font-medium text-[var(--accent-secondary)]">{dept.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Global Hubs View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {hubs.map((hub, i) => (
            <div
              key={i}
              className="p-3.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Building2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{hub.city}</span>
                </div>
                <span className="text-3xs font-medium uppercase tracking-wider text-[var(--text-muted)] px-1.5 py-0.5 rounded bg-[var(--surface-card)]">
                  {hub.region}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-lg font-extrabold font-mono text-[var(--text-primary)]">
                  {hub.count} <span className="text-xs font-normal text-[var(--text-muted)]">staff</span>
                </span>
                <span className="text-3xs font-medium text-emerald-400">
                  {hub.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

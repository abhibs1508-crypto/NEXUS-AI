'use client';

import React from 'react';
import { ArrowDown, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface FunnelStage {
  id: string;
  name: string;
  count: number;
  conversionRate: number; // percentage of previous stage
  avgDaysInStage: number;
  color: string;
}

export interface HiringFunnelChartProps {
  stages?: FunnelStage[];
  className?: string;
}

export const HiringFunnelChart: React.FC<HiringFunnelChartProps> = ({
  stages: customStages,
  className,
}) => {
  const defaultStages: FunnelStage[] = [
    { id: 'sourced', name: 'Talent Sourced', count: 420, conversionRate: 100, avgDaysInStage: 4, color: 'bg-blue-500' },
    { id: 'screened', name: 'Recruiter Screen', count: 148, conversionRate: 35.2, avgDaysInStage: 6, color: 'bg-cyan-500' },
    { id: 'interview', name: 'Technical Loop', count: 52, conversionRate: 35.1, avgDaysInStage: 8, color: 'bg-[#FF6B00]' },
    { id: 'offer', name: 'Executive Offer', count: 14, conversionRate: 26.9, avgDaysInStage: 3, color: 'bg-emerald-500' },
    { id: 'accepted', name: 'Offers Accepted', count: 12, conversionRate: 85.7, avgDaysInStage: 2, color: 'bg-emerald-400' },
  ];

  const stages = customStages || defaultStages;
  const maxCount = stages[0]?.count || 420;

  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md space-y-4 shadow-flat',
        className
      )}
    >
      <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Hiring Funnel Velocity & ATS Conversion
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            Stage progression drop-off analysis and pipeline cycle turnaround times
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono font-bold text-emerald-400">85.7% Offer Win Rate</span>
          <p className="text-3xs text-[var(--text-muted)]">Avg 23.0 Days End-to-End</p>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        {stages.map((stage, idx) => {
          const barWidthPercent = Math.max(14, (stage.count / maxCount) * 100);

          return (
            <div key={stage.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{stage.name}</span>
                <div className="flex items-center gap-3 font-mono text-2xs">
                  <span className="text-[var(--text-muted)] flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {stage.avgDaysInStage}d avg
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {stage.count} <span className="text-3xs text-[var(--text-muted)]">candidates</span>
                  </span>
                </div>
              </div>

              {/* Funnel Width Bar */}
              <div className="h-4 w-full rounded-full bg-[var(--surface-card)] overflow-hidden flex items-center p-0.5 border border-[var(--border-subtle)]">
                <div
                  style={{ width: `${barWidthPercent}%` }}
                  className={cn(
                    'h-full rounded-full transition-all duration-700 flex items-center justify-end pr-2 text-3xs font-mono font-bold text-white shadow-sm',
                    stage.color
                  )}
                >
                  {barWidthPercent > 20 && `${stage.conversionRate.toFixed(1)}%`}
                </div>
              </div>

              {idx < stages.length - 1 && (
                <div className="flex justify-center -my-0.5">
                  <ArrowDown className="h-3 w-3 text-[var(--text-muted)] opacity-40" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
import { Briefcase } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { HiringOverview } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface RecruitmentWidgetProps {
  data?: HiringOverview;
  className?: string;
}

export const RecruitmentWidget: React.FC<RecruitmentWidgetProps> = ({ data, className }) => {
  if (!data) return null;

  return (
    <Card className={cn('p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500 border border-purple-500/20">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">Recruitment & Talent Pipeline</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">ATS requisition tracking & velocity</p>
          </div>
        </div>
        <Badge variant="accent" dot className="text-2xs font-semibold">
          {data.openRequisitions} Requisitions Active
        </Badge>
      </div>

      {/* Top 3 KPI metrics */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">Candidates</span>
          <div className="mt-1 text-lg font-bold font-mono text-purple-400">{data.activeCandidates}</div>
          <span className="text-3xs text-[var(--text-muted)] font-medium">In Active Pipeline</span>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">Interviews</span>
          <div className="mt-1 text-lg font-bold font-mono text-blue-400">{data.interviewsScheduledThisWeek}</div>
          <span className="text-3xs text-[var(--text-muted)] font-medium">Scheduled This Week</span>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">Time to Hire</span>
          <div className="mt-1 text-lg font-bold font-mono text-emerald-400">{data.averageTimeToHireDays}d</div>
          <span className="text-3xs text-[var(--text-muted)] font-medium">Avg Sourcing Cycle</span>
        </div>
      </div>

      {/* Visual Pipeline Funnel */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-2xs">
          <span className="font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Candidate Pipeline Stages
          </span>
          <span className="text-3xs font-medium text-[var(--accent-primary)]">
            Offer Acceptance: {data.offerAcceptanceRate}%
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center">
          {data.pipelineStages.map((stg, i) => (
            <div
              key={i}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2 text-2xs flex flex-col justify-between"
            >
              <span className="text-3xs text-[var(--text-muted)] font-semibold truncate">{stg.stage}</span>
              <span className="text-sm font-bold font-mono text-[var(--text-primary)] my-0.5">
                {stg.count}
              </span>
              <span className="text-3xs font-mono text-[var(--accent-primary)]">{stg.percentage}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

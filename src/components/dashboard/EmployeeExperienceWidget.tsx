import React from 'react';
import { HeartHandshake, MessageSquare, BarChart3, Sparkles } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { EmployeeExperienceMetrics } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface EmployeeExperienceWidgetProps {
  data?: EmployeeExperienceMetrics;
  className?: string;
}

export const EmployeeExperienceWidget: React.FC<EmployeeExperienceWidgetProps> = ({
  data,
  className,
}) => {
  if (!data) return null;

  return (
    <Card className={cn('p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/20">
            <HeartHandshake className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">Employee Experience & Culture</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">Sentiment, recognition & pulse feedback</p>
          </div>
        </div>
        <Badge variant="accent" dot className="text-2xs font-semibold">
          {data.engagementScore}/10 eNPS Score
        </Badge>
      </div>

      {/* 3 Metric Blocks */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)] flex items-center justify-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-400" /> Kudos
          </span>
          <div className="mt-1 text-base font-bold font-mono text-amber-400">
            {data.kudosSentThisMonth}
          </div>
          <span className="text-3xs text-[var(--text-muted)]">Sent This Month</span>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)] flex items-center justify-center gap-1">
            <BarChart3 className="h-3 w-3 text-blue-400" /> Surveys
          </span>
          <div className="mt-1 text-base font-bold font-mono text-blue-400">
            {data.surveyParticipationRate}%
          </div>
          <span className="text-3xs text-[var(--text-muted)]">Participation</span>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)] flex items-center justify-center gap-1">
            <MessageSquare className="h-3 w-3 text-purple-400" /> Feed
          </span>
          <div className="mt-1 text-base font-bold font-mono text-purple-400">
            {data.activeDiscussionsCount}
          </div>
          <span className="text-3xs text-[var(--text-muted)]">Community Posts</span>
        </div>
      </div>

      {/* Sentiment Breakdown */}
      <div className="space-y-2 pt-1">
        <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Real-time Workforce Sentiment Distribution
        </span>
        <div className="flex h-3 w-full rounded-full overflow-hidden bg-[var(--surface-panel)]">
          <div
            className="bg-emerald-500 h-full"
            style={{ width: `${data.sentimentBreakdown.positive}%` }}
            title={`Positive: ${data.sentimentBreakdown.positive}%`}
          />
          <div
            className="bg-amber-400 h-full"
            style={{ width: `${data.sentimentBreakdown.neutral}%` }}
            title={`Neutral: ${data.sentimentBreakdown.neutral}%`}
          />
          <div
            className="bg-rose-500 h-full"
            style={{ width: `${data.sentimentBreakdown.concerning}%` }}
            title={`Concerning: ${data.sentimentBreakdown.concerning}%`}
          />
        </div>
        <div className="flex items-center justify-between text-3xs text-[var(--text-muted)] font-medium">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Positive ({data.sentimentBreakdown.positive}%)
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Neutral ({data.sentimentBreakdown.neutral}%)
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Alert ({data.sentimentBreakdown.concerning}%)
          </span>
        </div>
      </div>
    </Card>
  );
};

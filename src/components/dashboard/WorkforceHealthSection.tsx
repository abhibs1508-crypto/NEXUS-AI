import React from 'react';
import {
  Users,
  UserCheck,
  Briefcase,
  Clock,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { Card } from '../shared/Card';
import { Skeleton } from '../shared/Skeleton';
import { WorkforceHealthMetrics } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface WorkforceHealthSectionProps {
  metrics?: WorkforceHealthMetrics;
  isLoading?: boolean;
}

export const WorkforceHealthSection: React.FC<WorkforceHealthSectionProps> = ({
  metrics,
  isLoading = false,
}) => {
  if (isLoading || !metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-7 rounded-md" />
            </div>
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-24" />
          </Card>
        ))}
      </div>
    );
  }

  const kpis = [
    {
      id: 'total_employees',
      title: 'Total Headcount',
      value: metrics.totalEmployees.value.toLocaleString(),
      delta: metrics.totalEmployees.delta,
      trend: metrics.totalEmployees.trend,
      sublabel: `vs ${metrics.totalEmployees.prevValue} prev month`,
      icon: <Users className="h-4 w-4 text-blue-500" />,
      accentBg: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      colorLine: 'border-l-4 border-l-blue-500',
    },
    {
      id: 'active_employees',
      title: 'Active Workforce',
      value: metrics.activeEmployees.value.toLocaleString(),
      delta: metrics.activeEmployees.delta,
      trend: metrics.activeEmployees.trend,
      sublabel: `${metrics.activeEmployees.percentage}% active duty`,
      icon: <UserCheck className="h-4 w-4 text-emerald-500" />,
      accentBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      colorLine: 'border-l-4 border-l-emerald-500',
    },
    {
      id: 'open_positions',
      title: 'Open Requisitions',
      value: metrics.openPositions.value.toString(),
      delta: metrics.openPositions.delta,
      trend: metrics.openPositions.trend,
      sublabel: `${metrics.openPositions.urgentCount} marked urgent`,
      icon: <Briefcase className="h-4 w-4 text-purple-500" />,
      accentBg: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
      colorLine: 'border-l-4 border-l-purple-500',
    },
    {
      id: 'attendance_rate',
      title: 'Attendance Rate',
      value: `${metrics.attendanceRate.value}%`,
      delta: metrics.attendanceRate.delta,
      trend: metrics.attendanceRate.trend,
      sublabel: `Target: ${metrics.attendanceRate.target}%`,
      icon: <Clock className="h-4 w-4 text-amber-500" />,
      accentBg: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      colorLine: 'border-l-4 border-l-amber-500',
    },
    {
      id: 'learning_completion',
      title: 'LMS Completion',
      value: `${metrics.learningCompletion.value}%`,
      delta: metrics.learningCompletion.delta,
      trend: metrics.learningCompletion.trend,
      sublabel: `${metrics.learningCompletion.totalEnrolled} active learners`,
      icon: <GraduationCap className="h-4 w-4 text-cyan-500" />,
      accentBg: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
      colorLine: 'border-l-4 border-l-cyan-500',
    },
    {
      id: 'retention_rate',
      title: 'Retention Rate',
      value: `${metrics.retentionRate.value}%`,
      delta: metrics.retentionRate.delta,
      trend: metrics.retentionRate.trend,
      sublabel: `Benchmark: ${metrics.retentionRate.benchmark}%`,
      icon: <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />,
      accentBg: 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/20',
      colorLine: 'border-l-4 border-l-[var(--accent-primary)]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
      {kpis.map((kpi) => (
        <Card
          key={kpi.id}
          className={cn(
            'p-4 transition-all hover:bg-[var(--surface-card-hover)] hover:shadow-xs relative overflow-hidden',
            kpi.colorLine
          )}
        >
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {kpi.title}
            </span>
            <div
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md border text-xs',
                kpi.accentBg
              )}
            >
              {kpi.icon}
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)] font-mono">
              {kpi.value}
            </span>

            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-2xs font-semibold',
                kpi.trend === 'up' && 'text-[var(--color-success)]',
                kpi.trend === 'down' && 'text-[var(--color-danger)]',
                kpi.trend === 'neutral' && 'text-[var(--text-muted)]'
              )}
            >
              {kpi.trend === 'up' && <TrendingUp className="h-3 w-3" />}
              {kpi.trend === 'down' && <TrendingDown className="h-3 w-3" />}
              {kpi.trend === 'neutral' && <Minus className="h-3 w-3" />}
              {kpi.delta}
            </span>
          </div>

          <p className="mt-1 text-3xs text-[var(--text-muted)] font-medium truncate">
            {kpi.sublabel}
          </p>
        </Card>
      ))}
    </div>
  );
};

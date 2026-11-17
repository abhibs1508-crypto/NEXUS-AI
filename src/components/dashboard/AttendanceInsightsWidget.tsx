import React from 'react';
import { Clock, UserCheck, UserX, AlertCircle, Calendar } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { AttendanceOverview } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface AttendanceInsightsWidgetProps {
  data?: AttendanceOverview;
  className?: string;
}

export const AttendanceInsightsWidget: React.FC<AttendanceInsightsWidgetProps> = ({
  data,
  className,
}) => {
  if (!data) return null;

  return (
    <Card className={cn('p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">Attendance & Shift Coverage</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">Daily real-time check-in ledger</p>
          </div>
        </div>
        <Badge variant="success" dot className="text-2xs font-mono font-semibold">
          {data.attendancePercentage}% Present
        </Badge>
      </div>

      {/* 4 Stat Pills */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase flex items-center justify-center gap-1">
            <UserCheck className="h-3 w-3 text-emerald-400" /> Present
          </span>
          <div className="mt-1 text-base font-bold font-mono text-emerald-400">
            {data.presentToday}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase flex items-center justify-center gap-1">
            <UserX className="h-3 w-3 text-rose-400" /> Absent
          </span>
          <div className="mt-1 text-base font-bold font-mono text-rose-400">
            {data.absentToday}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase flex items-center justify-center gap-1">
            <AlertCircle className="h-3 w-3 text-amber-400" /> Late
          </span>
          <div className="mt-1 text-base font-bold font-mono text-amber-400">
            {data.lateArrivals}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase flex items-center justify-center gap-1">
            <Calendar className="h-3 w-3 text-blue-400" /> On Leave
          </span>
          <div className="mt-1 text-base font-bold font-mono text-blue-400">
            {data.onLeaveToday}
          </div>
        </div>
      </div>

      {/* Department Comparison Progress */}
      <div className="space-y-2.5 pt-1">
        <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Department Attendance Breakdown
        </span>
        <div className="space-y-2">
          {data.departmentComparison.map((dept, i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between text-2xs">
                <span className="font-medium text-[var(--text-primary)]">{dept.department}</span>
                <span className="font-mono text-3xs text-[var(--text-secondary)]">
                  {dept.rate}% &bull; {dept.headcount} FTE
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--surface-panel)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full"
                  style={{ width: `${dept.rate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

import React from 'react';
import { GraduationCap, Award, BookOpen, Clock } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { LearningSummary } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface LearningWidgetProps {
  data?: LearningSummary;
  className?: string;
}

export const LearningWidget: React.FC<LearningWidgetProps> = ({ data, className }) => {
  if (!data) return null;

  return (
    <Card className={cn('p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">LMS & Skills Intelligence</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">Upskilling velocity & certifications</p>
          </div>
        </div>
        <Badge variant="success" dot className="text-2xs font-semibold">
          {data.completionRate}% Completion
        </Badge>
      </div>

      {/* 3 Metrics */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)] flex items-center justify-center gap-1">
            <BookOpen className="h-3 w-3 text-cyan-400" /> Completed
          </span>
          <div className="mt-1 text-base font-bold font-mono text-[var(--text-primary)]">
            {data.coursesCompleted}
            <span className="text-3xs text-[var(--text-muted)] font-normal"> / {data.coursesAssigned}</span>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)] flex items-center justify-center gap-1">
            <Award className="h-3 w-3 text-amber-400" /> Badges
          </span>
          <div className="mt-1 text-base font-bold font-mono text-amber-400">
            {data.certificationsEarned}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-center">
          <span className="text-3xs font-semibold uppercase text-[var(--text-muted)] flex items-center justify-center gap-1">
            <Clock className="h-3 w-3 text-blue-400" /> Hours
          </span>
          <div className="mt-1 text-base font-bold font-mono text-blue-400">
            {data.learningHoursLogged}h
          </div>
        </div>
      </div>

      {/* Top Learning Programs */}
      <div className="space-y-2 pt-1">
        <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Active Enterprise Learning Tracks
        </span>
        <div className="space-y-2">
          {data.topPrograms.map((prog, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-2xs">
                <span className="font-medium text-[var(--text-primary)] truncate max-w-[200px]">
                  {prog.name}
                </span>
                <span className="font-mono text-3xs text-[var(--text-secondary)]">
                  {prog.progress}% &bull; {prog.enrolled} enrolled
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--surface-panel)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-500 rounded-full"
                  style={{ width: `${prog.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

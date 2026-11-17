'use client';

import React from 'react';
import {
  Users,
  Activity,
  Clock,
  GraduationCap,
  Briefcase,
  Layers,
} from 'lucide-react';
import { StatCard } from '../shared/StatCard';
import { WorkforceHealthMetrics } from '../../services/dashboard.service';

export interface WorkforcePulseProps {
  metrics?: WorkforceHealthMetrics;
  isLoading?: boolean;
}

export const WorkforcePulse: React.FC<WorkforcePulseProps> = ({
  metrics,
  isLoading = false,
}) => {
  // Sparkline mock trend data arrays for rich visualization
  const headcountTrend = [1180, 1195, 1210, 1205, 1225, 1240, 1248];
  const capacityTrend = [88, 90, 89, 92, 91, 94, 94.2];
  const attendanceTrend = [95, 96, 94, 95, 97, 96.8];
  const learningTrend = [68, 72, 75, 78, 80, 82.4];
  const hiringTrend = [12, 14, 15, 18, 16, 18];
  const retentionTrend = [96.5, 96.8, 97.0, 96.9, 97.4, 97.6];

  if (isLoading || !metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] animate-pulse p-4 space-y-3"
          >
            <div className="h-4 w-24 bg-[var(--surface-panel)] rounded" />
            <div className="h-8 w-16 bg-[var(--surface-panel)] rounded" />
            <div className="h-3 w-28 bg-[var(--surface-panel)] rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Workforce Pulse & Capacity Radar
          </h3>
          <p className="text-2xs text-[var(--text-muted)]">
            Real-time organizational velocity, attendance health & capability indexing
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-3xs font-mono font-medium border border-emerald-500/20">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
          Synchronized
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* 1. Total Headcount */}
        <StatCard
          title="Total Headcount"
          value={metrics.totalEmployees.value.toLocaleString()}
          delta={{
            value: `+${metrics.totalEmployees.delta}%`,
            trend: metrics.totalEmployees.trend,
            label: `vs ${metrics.totalEmployees.prevValue} prev month`,
          }}
          icon={<Users className="h-4 w-4" />}
          colorTheme="orange"
          sparklineData={headcountTrend}
        />

        {/* 2. Workforce Capacity */}
        <StatCard
          title="Capacity Rate"
          value={`${metrics.activeEmployees.percentage}%`}
          delta={{
            value: `+${metrics.activeEmployees.delta}%`,
            trend: metrics.activeEmployees.trend,
            label: `${metrics.activeEmployees.value} active duty`,
          }}
          icon={<Layers className="h-4 w-4" />}
          colorTheme="blue"
          sparklineData={capacityTrend}
        />

        {/* 3. Attendance Health */}
        <StatCard
          title="Attendance Health"
          value={`${metrics.attendanceRate.value}%`}
          delta={{
            value: `+${metrics.attendanceRate.delta}%`,
            trend: metrics.attendanceRate.trend,
            label: `Target: ${metrics.attendanceRate.target}%`,
          }}
          icon={<Clock className="h-4 w-4" />}
          colorTheme="emerald"
          sparklineData={attendanceTrend}
        />

        {/* 4. Hiring Velocity */}
        <StatCard
          title="Open Requisitions"
          value={metrics.openPositions.value}
          delta={{
            value: `${metrics.openPositions.urgentCount} urgent`,
            trend: metrics.openPositions.trend,
            label: 'Avg 22 days to fill',
          }}
          icon={<Briefcase className="h-4 w-4" />}
          colorTheme="purple"
          sparklineData={hiringTrend}
        />

        {/* 5. Learning Progress */}
        <StatCard
          title="LMS Completion"
          value={`${metrics.learningCompletion.value}%`}
          delta={{
            value: `+${metrics.learningCompletion.delta}%`,
            trend: metrics.learningCompletion.trend,
            label: `${metrics.learningCompletion.totalEnrolled} in active tracks`,
          }}
          icon={<GraduationCap className="h-4 w-4" />}
          colorTheme="amber"
          sparklineData={learningTrend}
        />

        {/* 6. Talent Retention */}
        <StatCard
          title="Retention Index"
          value={`${metrics.retentionRate.value}%`}
          delta={{
            value: `+${metrics.retentionRate.delta}%`,
            trend: metrics.retentionRate.trend,
            label: `Benchmark: ${metrics.retentionRate.benchmark}%`,
          }}
          icon={<Activity className="h-4 w-4" />}
          colorTheme="emerald"
          sparklineData={retentionTrend}
        />
      </div>
    </div>
  );
};

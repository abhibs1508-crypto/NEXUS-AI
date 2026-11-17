'use client';

import React, { useState } from 'react';
import {
  Clock,
  Calendar,
  Sparkles,
  CheckCircle2,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { Card, CardTitle } from '../../shared/Card';
import { Button } from '../../shared/Button';
import { Badge } from '../../shared/Badge';
import { useAuthStore } from '../../../stores/useAuthStore';
import { DashboardData } from '../../../services/dashboard.service';
import { LearningWidget } from '../LearningWidget';
import { ActivityFeedWidget } from '../ActivityFeedWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

export interface EmployeeViewProps {
  data: DashboardData;
}

export const EmployeeView: React.FC<EmployeeViewProps> = ({ data }) => {
  const { user } = useAuthStore();
  const [isClockedIn, setIsClockedIn] = useState(true);
  const clockTime = '09:02 AM';
  const isLearningEnabled = useFeatureFlag('LEARNING');

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : 'Team Member';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Personal Profile & Workday Status Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Profile Card */}
        <Card className="lg:col-span-8 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20 font-bold text-lg">
              {user?.firstName?.[0] || 'U'}
              {user?.lastName?.[0] || ''}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[var(--text-primary)]">{displayName}</h3>
                <Badge variant="accent" className="text-3xs font-mono">
                  {user?.roles?.[0] || 'Employee'}
                </Badge>
              </div>
              <p className="text-2xs text-[var(--text-secondary)]">
                {user?.email} &bull; Enterprise Tenant Partition
              </p>
              <div className="flex items-center gap-2 pt-1 text-3xs text-[var(--text-muted)]">
                <span className="flex items-center gap-1">
                  <Building2 className="h-3 w-3" /> {user?.organization?.name || 'Acme Global'}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-[var(--color-success)]">
                  <CheckCircle2 className="h-3 w-3" /> Account Active
                </span>
              </div>
            </div>
          </div>

          {/* Quick Clock-in Widget */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 text-center w-full sm:w-auto shrink-0 space-y-2">
            <div className="flex items-center justify-between gap-3 text-2xs">
              <span className="text-[var(--text-muted)]">Today&apos;s Shift:</span>
              <span className="font-semibold text-emerald-400 flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {isClockedIn ? `Clocked in at ${clockTime}` : 'Clocked Out'}
              </span>
            </div>
            <Button
              size="sm"
              variant={isClockedIn ? 'outline' : 'primary'}
              onClick={() => setIsClockedIn(!isClockedIn)}
              className="w-full text-xs font-semibold"
            >
              <Clock className="h-3.5 w-3.5 mr-1.5" />
              {isClockedIn ? 'Punch Out' : 'Punch In Now'}
            </Button>
          </div>
        </Card>

        {/* Leave Balance Preview */}
        <Card className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-400" />
              <CardTitle className="text-xs font-bold">Annual PTO Balance</CardTitle>
            </div>
            <span className="text-2xs font-mono font-bold text-blue-400">18.5 Days</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center my-3">
            <div className="rounded bg-[var(--surface-panel)] p-2">
              <span className="text-3xs text-[var(--text-muted)] block">Used (YTD)</span>
              <span className="text-sm font-bold font-mono text-[var(--text-primary)]">6.5d</span>
            </div>
            <div className="rounded bg-[var(--surface-panel)] p-2">
              <span className="text-3xs text-[var(--text-muted)] block">Sick Leave</span>
              <span className="text-sm font-bold font-mono text-emerald-400">8.0d</span>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full text-2xs justify-center">
            Request Leave Approval
            <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        </Card>
      </div>

      {/* 2. My Learning & Kudos Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {isLearningEnabled && (
          <div className="lg:col-span-7">
            <LearningWidget data={data.learning} />
          </div>
        )}
        <div className={isLearningEnabled ? 'lg:col-span-5' : 'lg:col-span-12'}>
          <Card className="p-5 space-y-3 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <CardTitle className="text-xs font-bold">Recognition Kudos Vault</CardTitle>
              </div>
              <Badge variant="accent" className="text-3xs font-mono">+650 pts</Badge>
            </div>
            <div className="space-y-2 text-2xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-[var(--text-primary)]">
                    &ldquo;Innovation Spotlight Award&rdquo;
                  </span>
                  <span className="text-3xs text-[var(--text-muted)] font-mono">2h ago</span>
                </div>
                <p className="text-3xs text-[var(--text-secondary)]">
                  Awarded by Liam Hughes: &ldquo;Outstanding work leading the v12.1 enterprise migration rollout!&rdquo;
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-[var(--text-primary)]">
                    &ldquo;Peer Collaboration Champion&rdquo;
                  </span>
                  <span className="text-3xs text-[var(--text-muted)] font-mono">1w ago</span>
                </div>
                <p className="text-3xs text-[var(--text-secondary)]">
                  Awarded by Sarah Connor: &ldquo;Always helpful unblocking cross-functional dependencies.&rdquo;
                </p>
              </div>
            </div>
            <Button variant="primary" size="sm" className="w-full text-2xs justify-center mt-2">
              Send Kudos to Teammate
            </Button>
          </Card>
        </div>
      </div>

      {/* 3. Organizational Activity Feed */}
      <ActivityFeedWidget activities={data.recentActivities} />
    </div>
  );
};

'use client';

import React from 'react';
import { DashboardData } from '../../../services/dashboard.service';
import { WorkflowCenterWidget } from '../WorkflowCenterWidget';
import { AttendanceInsightsWidget } from '../AttendanceInsightsWidget';
import { LearningWidget } from '../LearningWidget';
import { EmployeeExperienceWidget } from '../EmployeeExperienceWidget';
import { ActivityFeedWidget } from '../ActivityFeedWidget';
import { Card } from '../../shared/Card';
import { Badge } from '../../shared/Badge';
import { Users, Target, CheckCircle, TrendingUp } from 'lucide-react';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

export interface ManagerViewProps {
  data: DashboardData;
  isLoading?: boolean;
}

export const ManagerView: React.FC<ManagerViewProps> = ({ data }) => {
  const isWorkflowEnabled = useFeatureFlag('WORKFLOW_ENGINE');
  const isExperienceEnabled = useFeatureFlag('EMPLOYEE_EXPERIENCE');
  const isLearningEnabled = useFeatureFlag('LEARNING');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Direct Team Overview Header Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-2xs font-semibold uppercase text-[var(--text-muted)]">
              Direct Reports
            </span>
            <Users className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">12 FTE</div>
          <p className="text-3xs text-[var(--color-success)] mt-1 flex items-center gap-1 font-medium">
            <TrendingUp className="h-3 w-3" /> 100% Retained in Q3
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-2xs font-semibold uppercase text-[var(--text-muted)]">
              Team Attendance
            </span>
            <CheckCircle className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">98.2%</div>
          <p className="text-3xs text-[var(--text-muted)] mt-1 font-medium">11 Present, 1 PTO</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-2xs font-semibold uppercase text-[var(--text-muted)]">
              OKR Milestones
            </span>
            <Target className="h-4 w-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">87.5%</div>
          <p className="text-3xs text-[var(--text-muted)] mt-1 font-medium">14 of 16 key results</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-2xs font-semibold uppercase text-[var(--text-muted)]">
              Approvals Due
            </span>
            <Badge variant="warning" className="text-3xs font-mono">
              {data.workflowCenter.approvalsPendingCount}
            </Badge>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {data.workflowCenter.approvalsPendingCount} Items
          </div>
          <p className="text-3xs text-[var(--text-muted)] mt-1 font-medium">Requires sign-off</p>
        </Card>
      </div>

      {/* 2. Team Approvals & Attendance Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {isWorkflowEnabled && (
          <div className="lg:col-span-6">
            <WorkflowCenterWidget data={data.workflowCenter} />
          </div>
        )}
        <div className={isWorkflowEnabled ? 'lg:col-span-6' : 'lg:col-span-12'}>
          <AttendanceInsightsWidget data={data.attendance} />
        </div>
      </div>

      {/* 3. Team Upskilling & Culture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {isLearningEnabled && (
          <div className="lg:col-span-6">
            <LearningWidget data={data.learning} />
          </div>
        )}
        {isExperienceEnabled && (
          <div className={isLearningEnabled ? 'lg:col-span-6' : 'lg:col-span-12'}>
            <EmployeeExperienceWidget data={data.employeeExperience} />
          </div>
        )}
      </div>

      {/* 4. Activity Feed */}
      <ActivityFeedWidget activities={data.recentActivities} />
    </div>
  );
};

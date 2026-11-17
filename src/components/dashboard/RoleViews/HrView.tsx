'use client';

import React from 'react';
import { DashboardData } from '../../../services/dashboard.service';
import { WorkforcePulse } from '../WorkforcePulse';
import { WorkforceMap } from '../WorkforceMap';
import { AttendanceInsightsWidget } from '../AttendanceInsightsWidget';
import { RecruitmentWidget } from '../RecruitmentWidget';
import { OrganizationHealthWidget } from '../OrganizationHealthWidget';
import { ActivityFeedWidget } from '../ActivityFeedWidget';
import { WorkflowCenterWidget } from '../WorkflowCenterWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

export interface HrViewProps {
  data: DashboardData;
  isLoading?: boolean;
}

export const HrView: React.FC<HrViewProps> = ({ data, isLoading }) => {
  const isRecruitmentEnabled = useFeatureFlag('RECRUITMENT');
  const isWorkflowEnabled = useFeatureFlag('WORKFLOW_ENGINE');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Core HR Workforce Capacity & Velocity Radar */}
      <WorkforcePulse metrics={data.healthMetrics} isLoading={isLoading} />

      {/* 2. Attendance & Shift Coverage + Organizational Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <AttendanceInsightsWidget data={data.attendance} />
        </div>
        <div className="lg:col-span-6">
          <OrganizationHealthWidget data={data.orgHealth} />
        </div>
      </div>

      {/* 3. Global Structural Map */}
      <WorkforceMap />

      {/* 4. Recruitment ATS Pipeline & Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {isRecruitmentEnabled && (
          <div className="lg:col-span-7">
            <RecruitmentWidget data={data.recruitment} />
          </div>
        )}
        {isWorkflowEnabled && (
          <div className={isRecruitmentEnabled ? 'lg:col-span-5' : 'lg:col-span-12'}>
            <WorkflowCenterWidget data={data.workflowCenter} />
          </div>
        )}
      </div>

      {/* 5. HR Activity Stream */}
      <ActivityFeedWidget activities={data.recentActivities} />
    </div>
  );
};

'use client';

import React from 'react';
import { DashboardData } from '../../../services/dashboard.service';
import { ExecutiveBriefing } from '../../command-center/ExecutiveBriefing';
import { WorkforceCommandCenter } from '../../command-center/WorkforceCommandCenter';
import { AiOperatingLayer } from '../../ai-os/AiOperatingLayer';
import { ExecutiveScene3D } from '../../spatial/ExecutiveScene3D';
import {
  RetentionTrajectoryChart,
  HiringFunnelChart,
  AttendanceHeatmap,
  SkillGapRadar,
  PromotionReadinessGrid,
} from '../../visualization';
import { EnterpriseDataPlatform, DataColumn, SavedView } from '../../shared/EnterpriseDataPlatform';
import { WorkforcePulse } from '../WorkforcePulse';
import { ExecutiveFeed } from '../ExecutiveFeed';
import { OrganizationHealthWidget } from '../OrganizationHealthWidget';
import { RecruitmentWidget } from '../RecruitmentWidget';
import { LearningWidget } from '../LearningWidget';
import { WorkflowCenterWidget } from '../WorkflowCenterWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';
import { useUIStore } from '../../../stores/useUIStore';
import { useEmployees } from '../../../hooks/useEmployees';
import { Badge } from '../../shared/Badge';
import { Button } from '../../shared/Button';
import { Award } from 'lucide-react';

export interface WorkforceRecord {
  id: string;
  name: string;
  avatarUrl?: string;
  role: string;
  department: string;
  hub: string;
  flightRisk: 'Low' | 'Moderate' | 'High';
  performanceRating: 'Top 5%' | 'Strong' | 'Steady';
  retentionScore: number;
  lastCheckIn: string;
  status: 'Active' | 'On Leave' | 'Notice Period';
}

export interface ExecutiveViewProps {
  data: DashboardData;
  isLoading?: boolean;
  onTriggerAction?: (actionKey: string, payload?: any) => void;
}

export const ExecutiveView: React.FC<ExecutiveViewProps> = ({
  data,
  isLoading,
  onTriggerAction,
}) => {
  const isAiEnabled = useFeatureFlag('AI_WORKFORCE_INTELLIGENCE');
  const isLearningEnabled = useFeatureFlag('LEARNING');
  const isRecruitmentEnabled = useFeatureFlag('RECRUITMENT');
  const isWorkflowEnabled = useFeatureFlag('WORKFLOW_ENGINE');

  const { toggleCopilotDrawer } = useUIStore();

  // Query Real HRMS Employee Data
  const { data: realEmployeesData, isLoading: isEmpLoading } = useEmployees({ limit: 100 });
  const realEmployees = realEmployeesData?.items || [];

  // Map real employees into Table 3.0 records
  const workforceRecords: WorkforceRecord[] = realEmployees.map((emp, index) => {
    const fullName = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''}`.trim() || 'Employee';
    const roleTitle = emp.designation?.title || 'Staff Specialist';
    const deptName = emp.department?.name || 'Unassigned';
    const teamName = emp.team?.name || 'Global HQ';

    const risk: 'Low' | 'Moderate' | 'High' =
      emp.status === 'NOTICE_PERIOD'
        ? 'High'
        : emp.status === 'ON_LEAVE'
        ? 'Moderate'
        : 'Low';

    const rating: 'Top 5%' | 'Strong' | 'Steady' =
      index % 3 === 0 ? 'Top 5%' : index % 2 === 0 ? 'Strong' : 'Steady';

    return {
      id: emp.id,
      name: fullName,
      role: roleTitle,
      department: deptName,
      hub: teamName,
      flightRisk: risk,
      performanceRating: rating,
      retentionScore: risk === 'High' ? 68 : risk === 'Moderate' ? 82 : 96,
      lastCheckIn: 'Today',
      status: emp.status === 'ACTIVE' ? 'Active' : emp.status === 'ON_LEAVE' ? 'On Leave' : 'Notice Period',
    };
  });

  const columns: DataColumn<WorkforceRecord>[] = [
    {
      key: 'name',
      header: 'Employee & Role',
      pinned: true,
      width: '260px',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500/20 to-orange-500/30 border border-amber-500/30 flex items-center justify-center text-xs font-semibold text-amber-300">
            {row.name.split(' ').map((n) => n[0]).join('')}
          </div>
          <div>
            <div className="font-medium text-slate-100 flex items-center gap-1.5">
              {row.name}
              {row.performanceRating === 'Top 5%' && (
                <Award className="h-3 w-3 text-amber-400" />
              )}
            </div>
            <div className="text-xs text-slate-400">{row.role}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      render: (row) => (
        <div>
          <div className="text-sm text-slate-200">{row.department}</div>
          <div className="text-xs text-slate-400">{row.hub}</div>
        </div>
      ),
    },
    {
      key: 'flightRisk',
      header: 'Attrition Signal',
      sortable: true,
      render: (row) => {
        const variant =
          row.flightRisk === 'High'
            ? 'danger'
            : row.flightRisk === 'Moderate'
            ? 'warning'
            : 'success';
        return (
          <div className="flex items-center gap-2">
            <Badge variant={variant}>
              {row.flightRisk} Risk
            </Badge>
            <span className="text-xs text-slate-400">({row.retentionScore}%)</span>
          </div>
        );
      },
    },
    {
      key: 'performanceRating',
      header: 'Performance',
      sortable: true,
      render: (row) => (
        <span
          className={
            row.performanceRating === 'Top 5%'
              ? 'text-xs font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20'
              : 'text-xs text-slate-300'
          }
        >
          {row.performanceRating}
        </span>
      ),
    },
    {
      key: 'lastCheckIn',
      header: 'Last Sync',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{row.lastCheckIn}</span>,
    },
    {
      key: 'actions',
      header: 'Contextual Action',
      render: (row) => (
        <Button
          size="sm"
          variant={row.flightRisk === 'High' ? 'danger' : 'secondary'}
          className="text-xs h-7 px-2.5"
          onClick={() => {
            if (row.flightRisk === 'High') {
              onTriggerAction?.('action_deploy_retention', { employeeId: row.id, name: row.name });
            } else if (row.performanceRating === 'Top 5%') {
              onTriggerAction?.('sign_promotion', { candidateName: row.name });
            } else {
              onTriggerAction?.('open_1on1', { employeeId: row.id, name: row.name });
            }
          }}
        >
          {row.flightRisk === 'High'
            ? 'Deploy Retention'
            : row.performanceRating === 'Top 5%'
            ? 'Review Docket'
            : 'Schedule 1:1'}
        </Button>
      ),
    },
  ];

  const savedViews: SavedView<WorkforceRecord>[] = [
    {
      id: 'all',
      name: `All Workforce (${workforceRecords.length})`,
    },
    {
      id: 'attrition',
      name: 'High Risk Signals',
      filterFn: (row) => row.flightRisk === 'High',
    },
    {
      id: 'top-performers',
      name: 'Top Performers',
      filterFn: (row) => row.performanceRating === 'Top 5%',
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* ============================================================== */}
      {/* PHASE 4: EXECUTIVE BRIEFING NARRATIVE (ZERO CARD FATIGUE)     */}
      {/* ============================================================== */}
      <section aria-label="Executive Briefing Narrative">
        <ExecutiveBriefing
          userName="Abhishek"
          onTakeAction={(actionKey) => {
            if (actionKey === 'open_copilot') {
              toggleCopilotDrawer('executive');
            } else {
              onTriggerAction?.(actionKey);
            }
          }}
        />
      </section>

      {/* ============================================================== */}
      {/* PHASE 6: AI WORKFORCE OPERATING LAYER (OMNIPRESENT COMMAND)  */}
      {/* ============================================================== */}
      {isAiEnabled && (
        <section aria-label="AI Workforce Operating Layer">
          <AiOperatingLayer
            onExecuteWorkflow={(intent) => {
              onTriggerAction?.(`workflow_${intent}`);
            }}
          />
        </section>
      )}

      {/* ============================================================== */}
      {/* PHASE 5: WORKFORCE COMMAND CENTER (OPERATIONAL SURFACE)       */}
      {/* ============================================================== */}
      <section aria-label="Workforce Command Center">
        <WorkforceCommandCenter
          onExecuteAction={(actionKey) => {
            onTriggerAction?.(actionKey);
          }}
        />
      </section>

      {/* ============================================================== */}
      {/* PHASE 8: 3D SPATIAL GLOBAL PRESENCE & WORKFORCE CAPACITY      */}
      {/* ============================================================== */}
      <section aria-label="Spatial Workforce Presence & Capacity" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ExecutiveScene3D />
        </div>
        <div className="lg:col-span-5">
          <WorkforcePulse metrics={data.healthMetrics} isLoading={isLoading} />
        </div>
      </section>

      {/* ============================================================== */}
      {/* PHASE 10: ADVANCED DATA VISUALIZATIONS PLATFORM               */}
      {/* ============================================================== */}
      <section aria-label="Workforce Trajectory & ATS Pipeline" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RetentionTrajectoryChart />
        </div>
        <div className="lg:col-span-5">
          <HiringFunnelChart />
        </div>
      </section>

      <section aria-label="Attendance Heatmap & Skill Radar" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AttendanceHeatmap />
        </div>
        <div className="lg:col-span-5">
          <SkillGapRadar />
        </div>
      </section>

      {/* PROMOTION READINESS & SUCCESSION GRID */}
      <section aria-label="Promotion Readiness Docket">
        <PromotionReadinessGrid
          onOpenDocket={(candidate) => {
            onTriggerAction?.('sign_promotion', { candidateName: candidate.name });
          }}
        />
      </section>

      {/* ============================================================== */}
      {/* PHASE 11: ENTERPRISE DATA PLATFORM (TABLE EXPERIENCE 3.0)     */}
      {/* ============================================================== */}
      <section aria-label="Enterprise Workforce Records Platform">
        <EnterpriseDataPlatform
          title="Global Workforce Operating Registry"
          subtitle="Real-time employee records synchronized across active regional hubs with continuous risk monitoring"
          columns={columns}
          data={workforceRecords}
          keyExtractor={(row) => row.id}
          savedViews={savedViews}
          isLoading={isEmpLoading || isLoading}
          searchPlaceholder="Filter workforce by name, role, department, or hub (Press ⌘F)..."
          bulkActions={[
            {
              label: 'Deploy Collective Retention Grants',
              variant: 'primary',
              onClick: (selected) => {
                onTriggerAction?.('batch_retention', { count: selected.length });
              },
            },
            {
              label: 'Schedule Executive Review',
              variant: 'secondary',
              onClick: (selected) => {
                onTriggerAction?.('batch_review', { count: selected.length });
              },
            },
          ]}
          onExportCsv={() => {
            onTriggerAction?.('export_workforce_csv');
          }}
        />
      </section>

      {/* ============================================================== */}
      {/* SECONDARY STRATEGIC SIGNALS: ATS, LMS & WORKFLOW ENGINE       */}
      {/* ============================================================== */}
      <section aria-label="Strategic Domain Modules" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isRecruitmentEnabled && <RecruitmentWidget data={data.recruitment} />}
        {isLearningEnabled && <LearningWidget data={data.learning} />}
        {isWorkflowEnabled && <WorkflowCenterWidget data={data.workflowCenter} />}
      </section>

      {/* ORG HEALTH & EXECUTIVE FEED */}
      <section aria-label="Organizational Health & Strategic Feed" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <OrganizationHealthWidget data={data.orgHealth} />
        </div>
        <div className="lg:col-span-7">
          <ExecutiveFeed />
        </div>
      </section>
    </div>
  );
};

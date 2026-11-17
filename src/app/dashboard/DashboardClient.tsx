'use client';

import React, { useState } from 'react';
import { AppShell } from '../../components/shell';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { useDashboard } from '../../hooks/useDashboard';
import {
  DashboardHeader,
  DashboardFilters,
  QuickActionPanel,
  ExecutiveView,
  HrView,
  ManagerView,
  EmployeeView,
} from '../../components/dashboard';
import { LoadingState } from '../../components/shared/LoadingState';
import { ErrorState } from '../../components/shared/ErrorState';
import { Toast, ToastProps } from '../../components/shared/Toast';

export default function DashboardClient() {
  const [currentPath, setCurrentPath] = useState('/dashboard');
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const {
    data,
    isLoading,
    isRefreshing,
    error,
    timeframe,
    setTimeframe,
    department,
    setDepartment,
    roleView,
    setRoleView,
    refresh,
  } = useDashboard();

  const handleTriggerAction = (actionKey: string, payload?: any) => {
    switch (actionKey) {
      case 'action_deploy_retention':
        setActiveToast({
          message: payload?.name
            ? `Dispatched Equity Retention Grant for ${payload.name} ($15,000 RSUs)`
            : 'Dispatched $15,000 Equity Retention Grant & Retention Lead Assigned',
          type: 'success',
        });
        break;
      case 'action_fast_track_ats':
        setActiveToast({
          message: 'Fast-Track ATS Pipeline Activated: Sourcing agency pinged & screening expedited',
          type: 'success',
        });
        break;
      case 'action_rebalance_shifts':
        setActiveToast({
          message: 'Shift Balancing Algorithm Ran: Roster updated across 4 global teams',
          type: 'success',
        });
        break;
      case 'action_enroll_cohort':
        setActiveToast({
          message: '14 Engineers Enrolled in Cloud Architecture Upskilling Cohort',
          type: 'success',
        });
        break;
      case 'sign_promotion':
        setActiveToast({
          message: payload?.candidateName
            ? `Executive Docket Approved: Promotion sign-off sent for ${payload.candidateName}`
            : 'Executive Docket Approved: Promotion notification sent to HR & Manager',
          type: 'success',
        });
        break;
      case 'batch_approve':
        setActiveToast({
          message: 'Batch Executed: All pending executive approvals cleared and logged to audit trail',
          type: 'success',
        });
        break;
      case 'batch_retention':
        setActiveToast({
          message: `Collective Retention Strategy Activated for ${payload?.count || 3} employees`,
          type: 'success',
        });
        break;
      case 'batch_review':
        setActiveToast({
          message: `Scheduled executive reviews for ${payload?.count || 2} employees on leadership calendar`,
          type: 'info',
        });
        break;
      case 'export_workforce_csv':
        setActiveToast({
          message: 'Workforce Operating Registry exported to CSV (workforce_os_export.csv)',
          type: 'success',
        });
        break;
      case 'view_pulse':
        setActiveToast({
          message: 'Workforce Pulse telemetry synchronized with live regional hubs',
          type: 'info',
        });
        break;
      case 'workflow_attrition':
        setActiveToast({
          message: 'AI Workflow: Attrition risk analysis dispatched across engineering clusters',
          type: 'info',
        });
        break;
      case 'workflow_promotions':
        setActiveToast({
          message: 'AI Workflow: Evaluated 9-box performance scores for Q4 promotion candidates',
          type: 'info',
        });
        break;
      case 'workflow_attendance':
        setActiveToast({
          message: 'AI Workflow: Shift attendance anomalies audited against SLA baselines',
          type: 'info',
        });
        break;
      case 'workflow_report':
        setActiveToast({
          message: 'AI Workflow: Executive briefing summary prepared for Board of Directors',
          type: 'success',
        });
        break;
      case 'workflow_compliance':
        setActiveToast({
          message: 'AI Workflow: Overtime & labour compliance checks completed across all hubs',
          type: 'success',
        });
        break;
      case 'add_employee':
        setActiveToast({ message: 'Initiated Employee Onboarding Wizard', type: 'info' });
        break;
      case 'launch_recruitment':
        setActiveToast({ message: 'Navigating to ATS Requisition Builder', type: 'info' });
        break;
      case 'approve_leave':
        setRoleView('manager');
        setActiveToast({ message: 'Switched to Manager View for Leave Approvals', type: 'info' });
        break;
      case 'create_workflow':
        setActiveToast({ message: 'Opened Workflow Blueprint Designer', type: 'info' });
        break;
      case 'generate_ai_insight':
        setActiveToast({ message: 'AI Workforce Neural Analysis Dispatched', type: 'success' });
        break;
      case 'open_executive_copilot':
        setRoleView('executive');
        setActiveToast({ message: 'Executive Copilot Activated', type: 'info' });
        break;
      default:
        setActiveToast({ message: `Triggered action: ${actionKey}`, type: 'info' });
    }
  };

  const handleOpenSearch = () => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true })
    );
  };

  const handleOpenNotifications = () => {
    setActiveToast({ message: 'Notification Drawer Synced', type: 'info' });
  };

  return (
    <ProtectedRoute>
      <AppShell pathname={currentPath} onNavigate={setCurrentPath}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Dashboard Header Experience */}
          <DashboardHeader
            roleView={roleView}
            onRoleViewChange={setRoleView}
            onOpenQuickActions={() => setIsQuickActionOpen(true)}
            onOpenSearch={handleOpenSearch}
            onOpenNotifications={handleOpenNotifications}
          />

          {/* Timeframe & Department Controls */}
          <DashboardFilters
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            department={department}
            onDepartmentChange={setDepartment}
            roleView={roleView}
            isRefreshing={isRefreshing}
            onRefresh={refresh}
          />

          {/* Main Content Area */}
          {isLoading && !data ? (
            <div className="py-16 flex items-center justify-center">
              <LoadingState label="Aggregating Real-Time Enterprise Workforce Intelligence..." />
            </div>
          ) : error && !data ? (
            <ErrorState
              title="Failed to Load Dashboard"
              message={error}
              onRetry={refresh}
            />
          ) : data ? (
            <>
              {roleView === 'executive' && (
                <ExecutiveView
                  data={data}
                  isLoading={isRefreshing}
                  onTriggerAction={handleTriggerAction}
                />
              )}
              {roleView === 'hr' && (
                <HrView data={data} isLoading={isRefreshing} />
              )}
              {roleView === 'manager' && (
                <ManagerView data={data} isLoading={isRefreshing} />
              )}
              {roleView === 'employee' && (
                <EmployeeView data={data} />
              )}
            </>
          ) : null}

          {/* Quick Actions Modal */}
          <QuickActionPanel
            isOpen={isQuickActionOpen}
            onClose={() => setIsQuickActionOpen(false)}
            onTriggerAction={handleTriggerAction}
          />

          {/* Notification Toast */}
          {activeToast && (
            <div className="fixed bottom-6 right-6 z-50">
              <Toast
                id="dashboard-toast"
                title="Action Dispatched"
                type={activeToast.type}
                message={activeToast.message}
                onClose={() => setActiveToast(null)}
              />
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

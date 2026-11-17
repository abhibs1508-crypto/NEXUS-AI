'use client';

import React, { useState } from 'react';
import { GitPullRequest, CheckCircle } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Button } from '../shared/Button';
import { Badge } from '../shared/Badge';
import { WorkflowCenterMetrics, PendingApprovalItem } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface WorkflowCenterWidgetProps {
  data?: WorkflowCenterMetrics;
  className?: string;
}

export const WorkflowCenterWidget: React.FC<WorkflowCenterWidgetProps> = ({ data, className }) => {
  const [approvals, setApprovals] = useState<PendingApprovalItem[]>(
    data?.pendingApprovals || []
  );

  if (!data) return null;

  const handleAction = (id: string, _decision: 'approved' | 'rejected') => {
    setApprovals((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <Card className={cn('p-5 space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <GitPullRequest className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">Workflow & Approval Center</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">SLA enforcement & multi-tier governance</p>
          </div>
        </div>
        <Badge variant={approvals.length > 0 ? 'warning' : 'success'} dot className="text-2xs font-semibold">
          {approvals.length} Pending Actions
        </Badge>
      </div>

      {/* 4 Stat Pills */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase">Pending</span>
          <div className="text-base font-bold font-mono text-amber-400">{approvals.length}</div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase">Running</span>
          <div className="text-base font-bold font-mono text-blue-400">{data.activeWorkflowsRunning}</div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase">Escalations</span>
          <div className="text-base font-bold font-mono text-rose-400">{data.slaEscalationsCount}</div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2">
          <span className="text-3xs font-semibold text-[var(--text-muted)] uppercase">Overdue</span>
          <div className="text-base font-bold font-mono text-purple-400">{data.overdueTasksCount}</div>
        </div>
      </div>

      {/* Interactive Approvals List */}
      <div className="space-y-2 pt-1">
        <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Action Required Items
        </span>

        {approvals.length === 0 ? (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-6 text-center text-xs text-[var(--text-muted)]">
            <CheckCircle className="h-6 w-6 text-[var(--color-success)] mx-auto mb-1" />
            All pending governance approvals are cleared.
          </div>
        ) : (
          <div className="space-y-2">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 transition-colors hover:border-[var(--border-strong)] text-2xs"
              >
                <div className="space-y-0.5 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[var(--text-primary)] truncate max-w-[220px]">
                      {item.title}
                    </span>
                    {item.urgency === 'high' && (
                      <Badge variant="danger" className="text-3xs px-1.5 py-0">Urgent</Badge>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--text-secondary)]">
                    By <span className="font-medium text-[var(--text-primary)]">{item.requester.name}</span> &bull; {item.department} &bull; {item.submittedAt}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAction(item.id, 'rejected')}
                    className="h-6 px-2 text-3xs text-[var(--color-danger)] hover:bg-rose-500/10 border-rose-500/20"
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleAction(item.id, 'approved')}
                    className="h-6 px-2.5 text-3xs"
                  >
                    Approve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

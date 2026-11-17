import { WorkflowSlaStatus, WorkflowStatus, WorkflowType } from '@prisma/client';

export interface WorkflowInstanceMetricInput {
  id: string;
  workflowNumber: string;
  workflowType: WorkflowType;
  status: WorkflowStatus;
  slaStatus: WorkflowSlaStatus;
  department?: string | null;
  submittedAt: Date;
  completedAt?: Date | null;
  escalationCount?: number;
  currentStepOrder?: number;
  currentStepName?: string | null;
}

export interface DepartmentSpeedMetric {
  department: string;
  totalWorkflows: number;
  completedWorkflows: number;
  avgCycleTimeHours: number;
  slaCompliancePercent: number;
}

export interface ApprovalBottleneck {
  stepName: string;
  workflowType: WorkflowType;
  pendingCount: number;
  avgPendingHours: number;
  breachCount: number;
}

export interface DelayRecord {
  workflowNumber: string;
  workflowType: WorkflowType;
  stepName: string;
  delayHours: number;
  status: string;
}

export interface EscalationRecord {
  workflowNumber: string;
  workflowType: WorkflowType;
  escalationCount: number;
  reason?: string;
}

export interface ExecutiveDashboardMetrics {
  totalWorkflows: number;
  completedWorkflows: number;
  rejectedWorkflows: number;
  escalatedWorkflows: number;
  pendingWorkflows: number;
  slaCompliancePercent: number;
  averageCycleTimeHours: number;
  medianCycleTimeHours: number;
  approvalBottlenecks: ApprovalBottleneck[];
  departmentApprovalSpeed: DepartmentSpeedMetric[];
  topDelays: DelayRecord[];
  topEscalations: EscalationRecord[];
  typeBreakdown: Record<string, number>;
}

export class WorkflowAnalyticsEngine {
  /**
   * Aggregate executive dashboard metrics across workflow instances
   */
  public computeDashboardMetrics(
    instances: WorkflowInstanceMetricInput[],
    now: Date = new Date()
  ): ExecutiveDashboardMetrics {
    const totalWorkflows = instances.length;
    if (totalWorkflows === 0) {
      return {
        totalWorkflows: 0,
        completedWorkflows: 0,
        rejectedWorkflows: 0,
        escalatedWorkflows: 0,
        pendingWorkflows: 0,
        slaCompliancePercent: 100,
        averageCycleTimeHours: 0,
        medianCycleTimeHours: 0,
        approvalBottlenecks: [],
        departmentApprovalSpeed: [],
        topDelays: [],
        topEscalations: [],
        typeBreakdown: {},
      };
    }

    let completedWorkflows = 0;
    let rejectedWorkflows = 0;
    let escalatedWorkflows = 0;
    let pendingWorkflows = 0;
    let breachedWorkflows = 0;

    const cycleTimesHours: number[] = [];
    const deptMap: Record<
      string,
      { total: number; completed: number; durations: number[]; breached: number }
    > = {};
    const stepPendingMap: Record<
      string,
      { count: number; totalHours: number; breaches: number; type: WorkflowType }
    > = {};
    const delays: DelayRecord[] = [];
    const escalations: EscalationRecord[] = [];
    const typeBreakdown: Record<string, number> = {};

    for (const inst of instances) {
      // Type breakdown
      typeBreakdown[inst.workflowType] = (typeBreakdown[inst.workflowType] || 0) + 1;

      // Status counters
      if (inst.status === WorkflowStatus.COMPLETED || inst.status === WorkflowStatus.APPROVED) {
        completedWorkflows++;
      } else if (inst.status === WorkflowStatus.REJECTED) {
        rejectedWorkflows++;
      } else if (inst.status === WorkflowStatus.ESCALATED) {
        escalatedWorkflows++;
      } else {
        pendingWorkflows++;
      }

      // Escalation count
      if ((inst.escalationCount ?? 0) > 0) {
        escalations.push({
          workflowNumber: inst.workflowNumber,
          workflowType: inst.workflowType,
          escalationCount: inst.escalationCount ?? 1,
        });
      }

      // SLA Breaches
      if (inst.slaStatus === WorkflowSlaStatus.BREACHED) {
        breachedWorkflows++;
      }

      // Duration
      const end = inst.completedAt ?? now;
      const durationHours = Math.max(
        0,
        Number(((end.getTime() - inst.submittedAt.getTime()) / 3600000).toFixed(2))
      );
      cycleTimesHours.push(durationHours);

      // Track delays for active workflows taking more than 24h
      if (!inst.completedAt && durationHours > 24) {
        delays.push({
          workflowNumber: inst.workflowNumber,
          workflowType: inst.workflowType,
          stepName: inst.currentStepName || `Step ${inst.currentStepOrder || 1}`,
          delayHours: durationHours,
          status: inst.status,
        });
      }

      // Department aggregations
      const dept = inst.department || 'General';
      if (!deptMap[dept]) {
        deptMap[dept] = { total: 0, completed: 0, durations: [], breached: 0 };
      }
      deptMap[dept].total++;
      if (inst.completedAt) {
        deptMap[dept].completed++;
        deptMap[dept].durations.push(durationHours);
      }
      if (inst.slaStatus === WorkflowSlaStatus.BREACHED) {
        deptMap[dept].breached++;
      }

      // Step Bottleneck aggregations
      if (!inst.completedAt && inst.currentStepName) {
        const stepKey = `${inst.workflowType}::${inst.currentStepName}`;
        if (!stepPendingMap[stepKey]) {
          stepPendingMap[stepKey] = {
            count: 0,
            totalHours: 0,
            breaches: 0,
            type: inst.workflowType,
          };
        }
        stepPendingMap[stepKey].count++;
        stepPendingMap[stepKey].totalHours += durationHours;
        if (inst.slaStatus === WorkflowSlaStatus.BREACHED) {
          stepPendingMap[stepKey].breaches++;
        }
      }
    }

    // SLA Compliance %
    const compliantCount = Math.max(0, totalWorkflows - breachedWorkflows);
    const slaCompliancePercent = Number(
      ((compliantCount / totalWorkflows) * 100).toFixed(2)
    );

    // Cycle Time Metrics
    const avgCycleTimeHours = Number(
      (cycleTimesHours.reduce((a, b) => a + b, 0) / cycleTimesHours.length).toFixed(2)
    );
    const sortedDurations = [...cycleTimesHours].sort((a, b) => a - b);
    const mid = Math.floor(sortedDurations.length / 2);
    const medianCycleTimeHours =
      sortedDurations.length % 2 !== 0
        ? Number(sortedDurations[mid].toFixed(2))
        : Number(((sortedDurations[mid - 1] + sortedDurations[mid]) / 2).toFixed(2));

    // Department Speeds
    const departmentApprovalSpeed: DepartmentSpeedMetric[] = Object.entries(deptMap).map(
      ([department, stats]) => {
        const deptAvg =
          stats.durations.length > 0
            ? Number((stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length).toFixed(2))
            : 0;
        const deptSla = Number(
          (((stats.total - stats.breached) / stats.total) * 100).toFixed(2)
        );
        return {
          department,
          totalWorkflows: stats.total,
          completedWorkflows: stats.completed,
          avgCycleTimeHours: deptAvg,
          slaCompliancePercent: deptSla,
        };
      }
    );

    // Approval Bottlenecks (Top 5)
    const approvalBottlenecks: ApprovalBottleneck[] = Object.entries(stepPendingMap)
      .map(([key, stats]) => {
        const stepName = key.split('::')[1];
        return {
          stepName,
          workflowType: stats.type,
          pendingCount: stats.count,
          avgPendingHours: Number((stats.totalHours / stats.count).toFixed(2)),
          breachCount: stats.breaches,
        };
      })
      .sort((a, b) => b.pendingCount - a.pendingCount)
      .slice(0, 5);

    // Top Delays (Top 5 longest)
    const topDelays = delays.sort((a, b) => b.delayHours - a.delayHours).slice(0, 5);

    // Top Escalations (Top 5 most escalated)
    const topEscalations = escalations
      .sort((a, b) => b.escalationCount - a.escalationCount)
      .slice(0, 5);

    return {
      totalWorkflows,
      completedWorkflows,
      rejectedWorkflows,
      escalatedWorkflows,
      pendingWorkflows,
      slaCompliancePercent,
      averageCycleTimeHours: avgCycleTimeHours,
      medianCycleTimeHours,
      approvalBottlenecks,
      departmentApprovalSpeed,
      topDelays,
      topEscalations,
      typeBreakdown,
    };
  }
}

export const workflowAnalyticsEngine = new WorkflowAnalyticsEngine();

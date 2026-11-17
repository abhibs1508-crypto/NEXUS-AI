import { WorkflowSlaStatus, WorkflowType } from '@prisma/client';

export interface SlaEvaluationInput {
  instanceId: string;
  workflowType?: WorkflowType;
  submittedAt: Date;
  completedAt?: Date | null;
  maxDurationMinutes: number;
  warningThresholdPercent?: number; // default 80%
  now?: Date;
}

export interface SlaEvaluationResult {
  status: WorkflowSlaStatus;
  isBreached: boolean;
  isWarning: boolean;
  elapsedMinutes: number;
  remainingMinutes: number;
  maxDurationMinutes: number;
  percentElapsed: number;
  dueAt: Date;
  breachedAt?: Date;
}

export interface SlaMetricsInput {
  approvalDurationsHours: number[];
  totalWorkflows: number;
  breachedCount: number;
}

export interface SlaMetricsOutput {
  averageApprovalTimeHours: number;
  medianApprovalTimeHours: number;
  slaCompliancePercent: number;
  totalWorkflows: number;
  breachedCount: number;
  compliantCount: number;
}

export class WorkflowSlaEngine {
  /**
   * Evaluates current SLA status for a workflow instance or step
   */
  public evaluateSla(input: SlaEvaluationInput): SlaEvaluationResult {
    const now = input.now ?? new Date();
    const endTime = input.completedAt ?? now;
    const elapsedMs = endTime.getTime() - input.submittedAt.getTime();
    const elapsedMinutes = Math.max(0, Math.floor(elapsedMs / 60000));
    const maxMinutes = Math.max(1, input.maxDurationMinutes);
    const warningPercent = input.warningThresholdPercent ?? 80;

    const dueAt = new Date(input.submittedAt.getTime() + maxMinutes * 60000);
    const percentElapsed = Number(((elapsedMinutes / maxMinutes) * 100).toFixed(2));
    const remainingMinutes = Math.max(0, maxMinutes - elapsedMinutes);

    if (elapsedMinutes > maxMinutes) {
      return {
        status: WorkflowSlaStatus.BREACHED,
        isBreached: true,
        isWarning: false,
        elapsedMinutes,
        remainingMinutes: 0,
        maxDurationMinutes: maxMinutes,
        percentElapsed,
        dueAt,
        breachedAt: dueAt,
      };
    }

    if (percentElapsed >= warningPercent) {
      return {
        status: WorkflowSlaStatus.WARNING,
        isBreached: false,
        isWarning: true,
        elapsedMinutes,
        remainingMinutes,
        maxDurationMinutes: maxMinutes,
        percentElapsed,
        dueAt,
      };
    }

    return {
      status: WorkflowSlaStatus.WITHIN_SLA,
      isBreached: false,
      isWarning: false,
      elapsedMinutes,
      remainingMinutes,
      maxDurationMinutes: maxMinutes,
      percentElapsed,
      dueAt,
    };
  }

  /**
   * Calculate aggregated SLA metrics across a cohort of workflow instances:
   * - Average approval time
   * - Median approval time
   * - SLA compliance percentage
   */
  public calculateMetrics(input: SlaMetricsInput): SlaMetricsOutput {
    const { approvalDurationsHours, totalWorkflows, breachedCount } = input;

    if (totalWorkflows === 0 || approvalDurationsHours.length === 0) {
      return {
        averageApprovalTimeHours: 0,
        medianApprovalTimeHours: 0,
        slaCompliancePercent: 100,
        totalWorkflows: 0,
        breachedCount: 0,
        compliantCount: 0,
      };
    }

    // Average approval time
    const sum = approvalDurationsHours.reduce((acc, curr) => acc + curr, 0);
    const averageApprovalTimeHours = Number((sum / approvalDurationsHours.length).toFixed(2));

    // Median approval time
    const sorted = [...approvalDurationsHours].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const medianApprovalTimeHours =
      sorted.length % 2 !== 0
        ? Number(sorted[mid].toFixed(2))
        : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));

    // SLA compliance percentage
    const compliantCount = Math.max(0, totalWorkflows - breachedCount);
    const slaCompliancePercent = Number(
      ((compliantCount / totalWorkflows) * 100).toFixed(2)
    );

    return {
      averageApprovalTimeHours,
      medianApprovalTimeHours,
      slaCompliancePercent,
      totalWorkflows,
      breachedCount,
      compliantCount,
    };
  }

  /**
   * Get default SLA duration in minutes by workflow type
   */
  public getDefaultSlaMinutes(workflowType: WorkflowType): number {
    switch (workflowType) {
      case WorkflowType.LEAVE_REQUEST:
        return 24 * 60; // 24 hours
      case WorkflowType.REIMBURSEMENT_APPROVAL:
        return 48 * 60; // 48 hours
      case WorkflowType.LOAN_APPROVAL:
        return 72 * 60; // 72 hours
      case WorkflowType.JOB_OFFER:
        return 48 * 60; // 48 hours
      case WorkflowType.JOB_REQUISITION:
        return 72 * 60; // 72 hours
      case WorkflowType.DOCUMENT_APPROVAL:
      case WorkflowType.POLICY_APPROVAL:
        return 96 * 60; // 96 hours
      case WorkflowType.CONTRACT_APPROVAL:
        return 120 * 60; // 120 hours
      default:
        return 48 * 60; // default 48 hours
    }
  }
}

export const workflowSlaEngine = new WorkflowSlaEngine();

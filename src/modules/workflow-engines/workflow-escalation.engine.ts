import {
  WorkflowEscalationStatus,
  WorkflowEscalationType,
} from '@prisma/client';

export interface EscalationEvaluationInput {
  instanceId: string;
  stepId?: string;
  stepOrder?: number;
  submittedAt: Date;
  stepStartedAt?: Date;
  currentPendingDurationMinutes: number;
  currentApproverRole?: string;
  currentApproverId?: string;
}

export interface EscalationRulePolicy {
  id?: string;
  escalationType: WorkflowEscalationType;
  thresholdMinutes: number; // e.g. 2880 (48h), 4320 (72h), 5760 (96h)
  escalateToRole: string;
  escalateToUserId?: string;
  reason: string;
}

export interface EscalationAction {
  shouldEscalate: boolean;
  escalationType: WorkflowEscalationType;
  escalateToRole: string;
  escalateToUserId?: string;
  reason: string;
  thresholdMinutes: number;
  pendingDurationMinutes: number;
}

export class WorkflowEscalationEngine {
  /**
   * Default multi-tier enterprise escalation ladder:
   * 48 Hours (2880m) -> Escalate To Manager
   * 72 Hours (4320m) -> Escalate To Director
   * 96 Hours (5760m) -> Escalate To VP
   */
  public static readonly DEFAULT_LADDER: EscalationRulePolicy[] = [
    {
      escalationType: WorkflowEscalationType.MANAGER,
      thresholdMinutes: 48 * 60, // 48 Hours
      escalateToRole: 'MANAGER',
      reason: 'Approval step pending for over 48 hours without decision; escalated to Reporting Manager',
    },
    {
      escalationType: WorkflowEscalationType.DEPARTMENT_HEAD,
      thresholdMinutes: 72 * 60, // 72 Hours
      escalateToRole: 'DIRECTOR',
      reason: 'Approval step pending for over 72 hours; escalated to Department Director',
    },
    {
      escalationType: WorkflowEscalationType.EXECUTIVE,
      thresholdMinutes: 96 * 60, // 96 Hours
      escalateToRole: 'VP',
      reason: 'Approval step pending for over 96 hours; escalated to Vice President / Executive Leadership',
    },
  ];

  /**
   * Calculate pending duration in minutes from reference date
   */
  public calculatePendingMinutes(from: Date, now: Date = new Date()): number {
    const diffMs = now.getTime() - from.getTime();
    return Math.max(0, Math.floor(diffMs / 60000));
  }

  /**
   * Evaluates if a workflow step should be escalated according to ladder policies
   */
  public evaluateEscalation(
    input: EscalationEvaluationInput,
    policies: EscalationRulePolicy[] = WorkflowEscalationEngine.DEFAULT_LADDER,
    alreadyTriggeredMinutes: number[] = []
  ): EscalationAction | null {
    const pendingMinutes = input.currentPendingDurationMinutes;

    // Sort policies descending by threshold to evaluate highest applicable tier first
    const sorted = [...policies].sort((a, b) => b.thresholdMinutes - a.thresholdMinutes);

    for (const policy of sorted) {
      if (
        pendingMinutes >= policy.thresholdMinutes &&
        !alreadyTriggeredMinutes.includes(policy.thresholdMinutes)
      ) {
        return {
          shouldEscalate: true,
          escalationType: policy.escalationType,
          escalateToRole: policy.escalateToRole,
          escalateToUserId: policy.escalateToUserId,
          reason: policy.reason,
          thresholdMinutes: policy.thresholdMinutes,
          pendingDurationMinutes: pendingMinutes,
        };
      }
    }

    return null;
  }

  /**
   * Determine the next escalation target based on role hierarchy
   */
  public resolveNextRoleEscalation(currentRole: string): {
    escalatedRole: string;
    escalationType: WorkflowEscalationType;
  } {
    const normalized = currentRole.toUpperCase();
    if (normalized.includes('VP') || normalized.includes('EXECUTIVE') || normalized.includes('CHIEF')) {
      return {
        escalatedRole: 'CHIEF_EXECUTIVE_OFFICER',
        escalationType: WorkflowEscalationType.EXECUTIVE,
      };
    }
    if (normalized.includes('DIRECTOR') || normalized.includes('HEAD')) {
      return {
        escalatedRole: 'VP',
        escalationType: WorkflowEscalationType.EXECUTIVE,
      };
    }
    if (normalized.includes('MANAGER') || normalized.includes('LEAD')) {
      return {
        escalatedRole: 'DIRECTOR',
        escalationType: WorkflowEscalationType.DEPARTMENT_HEAD,
      };
    }
    return {
      escalatedRole: 'MANAGER',
      escalationType: WorkflowEscalationType.MANAGER,
    };
  }

  /**
   * Evaluate escalation status transition
   */
  public canTransitionEscalation(
    from: WorkflowEscalationStatus,
    to: WorkflowEscalationStatus
  ): boolean {
    if (from === to) return true;
    if (from === WorkflowEscalationStatus.PENDING) {
      return (
        to === WorkflowEscalationStatus.TRIGGERED ||
        to === WorkflowEscalationStatus.RESOLVED ||
        to === WorkflowEscalationStatus.CANCELLED
      );
    }
    if (from === WorkflowEscalationStatus.TRIGGERED) {
      return (
        to === WorkflowEscalationStatus.RESOLVED ||
        to === WorkflowEscalationStatus.CANCELLED
      );
    }
    return false;
  }
}

export const workflowEscalationEngine = new WorkflowEscalationEngine();

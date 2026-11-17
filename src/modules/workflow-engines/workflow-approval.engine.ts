import {
  WorkflowApprovalDecision,
  WorkflowApprovalMode,
  WorkflowStatus,
  WorkflowStepStatus,
} from '@prisma/client';

export interface ApproverDecisionRecord {
  id: string;
  approverId: string;
  approverRole?: string | null;
  decision: WorkflowApprovalDecision;
  weight?: number;
  comments?: string | null;
  decidedAt?: Date | null;
}

export interface StepEvaluationResult {
  isComplete: boolean;
  isApproved: boolean;
  isRejected: boolean;
  status: WorkflowStepStatus;
  approvedCount: number;
  rejectedCount: number;
  pendingCount: number;
  totalCount: number;
  weightedScore?: number;
  requiredWeight?: number;
  notes?: string;
}

export interface InstanceEvaluationInput {
  currentStepOrder: number;
  steps: Array<{
    stepOrder: number;
    status: WorkflowStepStatus;
    approvalMode: WorkflowApprovalMode;
    approvals: ApproverDecisionRecord[];
  }>;
}

export interface InstanceEvaluationResult {
  overallStatus: WorkflowStatus;
  isCompleted: boolean;
  isApproved: boolean;
  isRejected: boolean;
  isEscalated: boolean;
  isCancelled: boolean;
  currentStepOrder: number;
  nextStepOrder?: number;
}

export interface TransitionValidationResult {
  isValid: boolean;
  fromStatus: WorkflowStatus;
  toStatus: WorkflowStatus;
  error?: string;
}

export class WorkflowApprovalEngine {
  private static readonly VALID_TRANSITIONS: Record<WorkflowStatus, WorkflowStatus[]> = {
    [WorkflowStatus.DRAFT]: [
      WorkflowStatus.SUBMITTED,
      WorkflowStatus.CANCELLED,
    ],
    [WorkflowStatus.SUBMITTED]: [
      WorkflowStatus.PENDING,
      WorkflowStatus.IN_REVIEW,
      WorkflowStatus.APPROVED,
      WorkflowStatus.REJECTED,
      WorkflowStatus.CANCELLED,
      WorkflowStatus.ESCALATED,
    ],
    [WorkflowStatus.PENDING]: [
      WorkflowStatus.IN_REVIEW,
      WorkflowStatus.APPROVED,
      WorkflowStatus.REJECTED,
      WorkflowStatus.ESCALATED,
      WorkflowStatus.CANCELLED,
    ],
    [WorkflowStatus.IN_REVIEW]: [
      WorkflowStatus.APPROVED,
      WorkflowStatus.REJECTED,
      WorkflowStatus.ESCALATED,
      WorkflowStatus.CANCELLED,
      WorkflowStatus.PENDING,
    ],
    [WorkflowStatus.APPROVED]: [
      WorkflowStatus.COMPLETED,
      WorkflowStatus.CANCELLED,
    ],
    [WorkflowStatus.REJECTED]: [
      WorkflowStatus.DRAFT, // allow resubmission
      WorkflowStatus.CANCELLED,
    ],
    [WorkflowStatus.CANCELLED]: [],
    [WorkflowStatus.ESCALATED]: [
      WorkflowStatus.PENDING,
      WorkflowStatus.IN_REVIEW,
      WorkflowStatus.APPROVED,
      WorkflowStatus.REJECTED,
      WorkflowStatus.CANCELLED,
    ],
    [WorkflowStatus.COMPLETED]: [],
  };

  /**
   * Validate if a status transition is permitted by the workflow state machine
   */
  public validateTransition(
    currentStatus: WorkflowStatus,
    targetStatus: WorkflowStatus
  ): TransitionValidationResult {
    if (currentStatus === targetStatus) {
      return { isValid: true, fromStatus: currentStatus, toStatus: targetStatus };
    }

    const allowed = WorkflowApprovalEngine.VALID_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(targetStatus)) {
      return {
        isValid: false,
        fromStatus: currentStatus,
        toStatus: targetStatus,
        error: `Cannot transition workflow instance status from ${currentStatus} to ${targetStatus}`,
      };
    }

    return {
      isValid: true,
      fromStatus: currentStatus,
      toStatus: targetStatus,
    };
  }

  /**
   * Evaluate a single step's approval decisions based on its execution mode:
   * SINGLE, SEQUENTIAL, PARALLEL, WEIGHTED, MAJORITY_VOTE
   */
  public evaluateStepApprovals(
    mode: WorkflowApprovalMode,
    approvals: ApproverDecisionRecord[],
    options?: { requiredWeight?: number; requiredApprovals?: number }
  ): StepEvaluationResult {
    const totalCount = approvals.length;
    if (totalCount === 0) {
      return {
        isComplete: true,
        isApproved: true,
        isRejected: false,
        status: WorkflowStepStatus.APPROVED,
        approvedCount: 0,
        rejectedCount: 0,
        pendingCount: 0,
        totalCount: 0,
        notes: 'No approvals required for this step',
      };
    }

    const approvedCount = approvals.filter(
      (a) => a.decision === WorkflowApprovalDecision.APPROVED
    ).length;
    const rejectedCount = approvals.filter(
      (a) => a.decision === WorkflowApprovalDecision.REJECTED
    ).length;
    const pendingCount = approvals.filter(
      (a) =>
        a.decision === WorkflowApprovalDecision.PENDING ||
        a.decision === WorkflowApprovalDecision.DELEGATED ||
        a.decision === WorkflowApprovalDecision.ESCALATED
    ).length;

    switch (mode) {
      case WorkflowApprovalMode.SINGLE: {
        // Any single approval approves; any single rejection rejects
        if (rejectedCount > 0) {
          return {
            isComplete: true,
            isApproved: false,
            isRejected: true,
            status: WorkflowStepStatus.REJECTED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: 'Single approver rejected step',
          };
        }
        if (approvedCount > 0) {
          return {
            isComplete: true,
            isApproved: true,
            isRejected: false,
            status: WorkflowStepStatus.APPROVED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: 'Single approver approved step',
          };
        }
        return {
          isComplete: false,
          isApproved: false,
          isRejected: false,
          status: WorkflowStepStatus.IN_PROGRESS,
          approvedCount,
          rejectedCount,
          pendingCount,
          totalCount,
          notes: 'Pending single approver review',
        };
      }

      case WorkflowApprovalMode.SEQUENTIAL: {
        // Must be approved sequentially; first rejection terminates step
        if (rejectedCount > 0) {
          return {
            isComplete: true,
            isApproved: false,
            isRejected: true,
            status: WorkflowStepStatus.REJECTED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: 'Sequential step rejected',
          };
        }
        if (approvedCount === totalCount) {
          return {
            isComplete: true,
            isApproved: true,
            isRejected: false,
            status: WorkflowStepStatus.APPROVED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: 'All sequential approvers approved',
          };
        }
        return {
          isComplete: false,
          isApproved: false,
          isRejected: false,
          status: WorkflowStepStatus.IN_PROGRESS,
          approvedCount,
          rejectedCount,
          pendingCount,
          totalCount,
          notes: `Sequential approval in progress (${approvedCount}/${totalCount})`,
        };
      }

      case WorkflowApprovalMode.PARALLEL: {
        // All parallel approvers must approve (unless requiredApprovals threshold is specified)
        const threshold = options?.requiredApprovals ?? totalCount;
        if (rejectedCount > totalCount - threshold) {
          // Cannot meet required approvals threshold anymore
          return {
            isComplete: true,
            isApproved: false,
            isRejected: true,
            status: WorkflowStepStatus.REJECTED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: 'Parallel step rejected: insufficient remaining approvals to meet threshold',
          };
        }
        if (approvedCount >= threshold) {
          return {
            isComplete: true,
            isApproved: true,
            isRejected: false,
            status: WorkflowStepStatus.APPROVED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: `Parallel step approved (${approvedCount}/${threshold} required)`,
          };
        }
        return {
          isComplete: false,
          isApproved: false,
          isRejected: false,
          status: WorkflowStepStatus.IN_PROGRESS,
          approvedCount,
          rejectedCount,
          pendingCount,
          totalCount,
          notes: `Parallel approvals in progress (${approvedCount}/${threshold} required)`,
        };
      }

      case WorkflowApprovalMode.MAJORITY_VOTE: {
        const majorityThreshold = Math.floor(totalCount / 2) + 1;
        if (approvedCount >= majorityThreshold) {
          return {
            isComplete: true,
            isApproved: true,
            isRejected: false,
            status: WorkflowStepStatus.APPROVED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: `Majority approved: ${approvedCount}/${totalCount} (threshold: ${majorityThreshold})`,
          };
        }
        if (rejectedCount >= majorityThreshold) {
          return {
            isComplete: true,
            isApproved: false,
            isRejected: true,
            status: WorkflowStepStatus.REJECTED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            notes: `Majority rejected: ${rejectedCount}/${totalCount} (threshold: ${majorityThreshold})`,
          };
        }
        return {
          isComplete: false,
          isApproved: false,
          isRejected: false,
          status: WorkflowStepStatus.IN_PROGRESS,
          approvedCount,
          rejectedCount,
          pendingCount,
          totalCount,
          notes: `Majority vote in progress (${approvedCount} approved, ${rejectedCount} rejected, ${pendingCount} pending)`,
        };
      }

      case WorkflowApprovalMode.WEIGHTED: {
        const totalWeight = approvals.reduce((sum, a) => sum + (a.weight ?? 1.0), 0);
        const requiredWeight = options?.requiredWeight ?? totalWeight * 0.51; // default majority weight
        const approvedWeight = approvals
          .filter((a) => a.decision === WorkflowApprovalDecision.APPROVED)
          .reduce((sum, a) => sum + (a.weight ?? 1.0), 0);
        const rejectedWeight = approvals
          .filter((a) => a.decision === WorkflowApprovalDecision.REJECTED)
          .reduce((sum, a) => sum + (a.weight ?? 1.0), 0);

        if (approvedWeight >= requiredWeight) {
          return {
            isComplete: true,
            isApproved: true,
            isRejected: false,
            status: WorkflowStepStatus.APPROVED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            weightedScore: approvedWeight,
            requiredWeight,
            notes: `Weighted threshold achieved: ${approvedWeight.toFixed(2)}/${requiredWeight.toFixed(2)}`,
          };
        }

        const remainingPossibleWeight = totalWeight - rejectedWeight;
        if (remainingPossibleWeight < requiredWeight) {
          return {
            isComplete: true,
            isApproved: false,
            isRejected: true,
            status: WorkflowStepStatus.REJECTED,
            approvedCount,
            rejectedCount,
            pendingCount,
            totalCount,
            weightedScore: approvedWeight,
            requiredWeight,
            notes: `Weighted step rejected: impossible to reach required weight of ${requiredWeight.toFixed(2)}`,
          };
        }

        return {
          isComplete: false,
          isApproved: false,
          isRejected: false,
          status: WorkflowStepStatus.IN_PROGRESS,
          approvedCount,
          rejectedCount,
          pendingCount,
          totalCount,
          weightedScore: approvedWeight,
          requiredWeight,
          notes: `Weighted approval in progress: ${approvedWeight.toFixed(2)}/${requiredWeight.toFixed(2)}`,
        };
      }

      default:
        throw new Error(`Unsupported approval mode: ${mode}`);
    }
  }

  /**
   * Evaluate the complete multi-step workflow instance state
   */
  public evaluateInstance(input: InstanceEvaluationInput): InstanceEvaluationResult {
    const sortedSteps = [...input.steps].sort((a, b) => a.stepOrder - b.stepOrder);
    if (sortedSteps.length === 0) {
      return {
        overallStatus: WorkflowStatus.COMPLETED,
        isCompleted: true,
        isApproved: true,
        isRejected: false,
        isEscalated: false,
        isCancelled: false,
        currentStepOrder: 0,
      };
    }

    // Check if any executed step is REJECTED
    const rejectedStep = sortedSteps.find(
      (s) => s.status === WorkflowStepStatus.REJECTED
    );
    if (rejectedStep) {
      return {
        overallStatus: WorkflowStatus.REJECTED,
        isCompleted: true,
        isApproved: false,
        isRejected: true,
        isEscalated: false,
        isCancelled: false,
        currentStepOrder: rejectedStep.stepOrder,
      };
    }

    // Check if any step is ESCALATED
    const escalatedStep = sortedSteps.find(
      (s) => s.status === WorkflowStepStatus.ESCALATED
    );
    if (escalatedStep) {
      return {
        overallStatus: WorkflowStatus.ESCALATED,
        isCompleted: false,
        isApproved: false,
        isRejected: false,
        isEscalated: true,
        isCancelled: false,
        currentStepOrder: escalatedStep.stepOrder,
      };
    }

    // Find first non-approved step
    const pendingStep = sortedSteps.find(
      (s) => s.status !== WorkflowStepStatus.APPROVED && s.status !== WorkflowStepStatus.SKIPPED
    );

    if (!pendingStep) {
      // All steps are completed and approved!
      return {
        overallStatus: WorkflowStatus.COMPLETED,
        isCompleted: true,
        isApproved: true,
        isRejected: false,
        isEscalated: false,
        isCancelled: false,
        currentStepOrder: sortedSteps[sortedSteps.length - 1].stepOrder,
      };
    }

    return {
      overallStatus:
        pendingStep.status === WorkflowStepStatus.IN_PROGRESS
          ? WorkflowStatus.IN_REVIEW
          : WorkflowStatus.PENDING,
      isCompleted: false,
      isApproved: false,
      isRejected: false,
      isEscalated: false,
      isCancelled: false,
      currentStepOrder: pendingStep.stepOrder,
      nextStepOrder: pendingStep.stepOrder,
    };
  }
}

export const workflowApprovalEngine = new WorkflowApprovalEngine();

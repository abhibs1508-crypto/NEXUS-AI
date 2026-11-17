import { DocumentApprovalStatus, WorkflowApprovalDecision, WorkflowApprovalMode } from '@prisma/client';
import { workflowApprovalEngine } from '../workflow-engines/workflow-approval.engine';

export interface ApprovalStepDefinition {
  step: number;
  approverId: string;
  approverRole?: string;
  status: DocumentApprovalStatus;
  comments?: string;
  decisionDate?: Date;
}

export interface TransitionValidationResult {
  isValid: boolean;
  fromStatus: DocumentApprovalStatus;
  toStatus: DocumentApprovalStatus;
  error?: string;
}

export interface ApprovalChainEvaluationResult {
  isFullyApproved: boolean;
  isRejected: boolean;
  currentStep: number;
  nextStepApproverId?: string;
  nextStepApproverRole?: string;
  overallStatus: DocumentApprovalStatus;
}

export class DocumentApprovalEngine {
  private static readonly VALID_TRANSITIONS: Record<DocumentApprovalStatus, DocumentApprovalStatus[]> = {
    [DocumentApprovalStatus.DRAFT]: [
      DocumentApprovalStatus.UNDER_REVIEW,
      DocumentApprovalStatus.PENDING_APPROVAL,
      DocumentApprovalStatus.ARCHIVED,
    ],
    [DocumentApprovalStatus.UNDER_REVIEW]: [
      DocumentApprovalStatus.PENDING_APPROVAL,
      DocumentApprovalStatus.DRAFT,
      DocumentApprovalStatus.REJECTED,
      DocumentApprovalStatus.ARCHIVED,
    ],
    [DocumentApprovalStatus.PENDING_APPROVAL]: [
      DocumentApprovalStatus.APPROVED,
      DocumentApprovalStatus.REJECTED,
      DocumentApprovalStatus.UNDER_REVIEW,
      DocumentApprovalStatus.ARCHIVED,
    ],
    [DocumentApprovalStatus.APPROVED]: [
      DocumentApprovalStatus.ARCHIVED,
      DocumentApprovalStatus.UNDER_REVIEW, // when a new major version requires re-approval
    ],
    [DocumentApprovalStatus.REJECTED]: [
      DocumentApprovalStatus.DRAFT,
      DocumentApprovalStatus.ARCHIVED,
    ],
    [DocumentApprovalStatus.ARCHIVED]: [
      DocumentApprovalStatus.DRAFT, // unarchive/restore
    ],
  };

  /**
   * Validate if a status transition is permitted by the state machine
   */
  public validateTransition(
    currentStatus: DocumentApprovalStatus,
    targetStatus: DocumentApprovalStatus
  ): TransitionValidationResult {
    const allowed = DocumentApprovalEngine.VALID_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(targetStatus)) {
      return {
        isValid: false,
        fromStatus: currentStatus,
        toStatus: targetStatus,
        error: `Cannot transition document status from ${currentStatus} to ${targetStatus}`,
      };
    }

    return {
      isValid: true,
      fromStatus: currentStatus,
      toStatus: targetStatus,
    };
  }

  /**
   * Evaluate multi-step approval chain progress via Centralized Workflow Approval Engine
   */
  public evaluateApprovalChain(steps: ApprovalStepDefinition[]): ApprovalChainEvaluationResult {
    if (steps.length === 0) {
      return {
        isFullyApproved: true,
        isRejected: false,
        currentStep: 0,
        overallStatus: DocumentApprovalStatus.APPROVED,
      };
    }

    // Sort by step ascending
    const sortedSteps = [...steps].sort((a, b) => a.step - b.step);

    // Delegate step decision evaluation to the Centralized Workflow Approval Engine
    const stepDecisions = sortedSteps.map((s) => ({
      id: String(s.step),
      approverId: s.approverId,
      approverRole: s.approverRole,
      decision:
        s.status === DocumentApprovalStatus.APPROVED
          ? WorkflowApprovalDecision.APPROVED
          : s.status === DocumentApprovalStatus.REJECTED
          ? WorkflowApprovalDecision.REJECTED
          : WorkflowApprovalDecision.PENDING,
    }));

    const evalResult = workflowApprovalEngine.evaluateStepApprovals(
      WorkflowApprovalMode.SEQUENTIAL,
      stepDecisions
    );

    if (evalResult.isRejected) {
      const rejectedStep = sortedSteps.find((s) => s.status === DocumentApprovalStatus.REJECTED);
      return {
        isFullyApproved: false,
        isRejected: true,
        currentStep: rejectedStep?.step || 1,
        overallStatus: DocumentApprovalStatus.REJECTED,
      };
    }

    if (evalResult.isApproved) {
      return {
        isFullyApproved: true,
        isRejected: false,
        currentStep: sortedSteps[sortedSteps.length - 1].step,
        overallStatus: DocumentApprovalStatus.APPROVED,
      };
    }

    // There is an active pending step
    const pendingStep = sortedSteps.find((s) => s.status !== DocumentApprovalStatus.APPROVED);
    return {
      isFullyApproved: false,
      isRejected: false,
      currentStep: pendingStep ? pendingStep.step : 1,
      nextStepApproverId: pendingStep?.approverId,
      nextStepApproverRole: pendingStep?.approverRole,
      overallStatus: DocumentApprovalStatus.PENDING_APPROVAL,
    };
  }

  /**
   * Calculate SLA due date for an approval step (e.g. 3 business days by default)
   */
  public calculateStepDueDate(days: number = 3): Date {
    const due = new Date();
    due.setDate(due.getDate() + Math.max(1, days));
    return due;
  }
}

export const documentApprovalEngine = new DocumentApprovalEngine();

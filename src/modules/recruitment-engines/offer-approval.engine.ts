import { WorkflowApprovalDecision, WorkflowApprovalMode } from '@prisma/client';
import { workflowApprovalEngine } from '../workflow-engines/workflow-approval.engine';

/**
 * NEXUS AI - Offer Approval Engine
 * Dynamic Multi-Tier Approvals, Threshold Escalation & Sequential Workflow Processing
 * Orchestrated through the centralized Enterprise Workflow Engine
 */

export type OfferApproverRoleType =
  | 'HIRING_MANAGER'
  | 'DEPARTMENT_HEAD'
  | 'FINANCE_DIRECTOR'
  | 'HR_DIRECTOR'
  | 'VP_TALENT';

export type ApprovalStatusType = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ApproverRecord {
  id: string;
  approverRole: OfferApproverRoleType;
  approverId: string;
  approverName?: string;
  approvalOrder: number;
  status: ApprovalStatusType;
  comments?: string | null;
  actionDate?: Date | null;
}

export interface DetermineApprovalChainInput {
  baseSalary: number;
  totalCompensation: number;
  isOverBudget: boolean;
  variancePercentage: number;
  hiringManagerId: string;
  departmentHeadId?: string;
  financeDirectorId?: string;
  hrDirectorId?: string;
  vpTalentId?: string;
}

export interface OfferApprovalEvaluationResult {
  isFullyApproved: boolean;
  isRejected: boolean;
  currentPendingRole?: OfferApproverRoleType;
  currentPendingApproverId?: string;
  completedApprovalsCount: number;
  totalRequiredApprovalsCount: number;
  progressPercentage: number;
  finalOfferStatus: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'DECLINED';
}

export class OfferApprovalEngine {
  /**
   * Generates required approval chain based on total compensation, budget variance, and role seniority
   */
  public static buildApprovalChain(input: DetermineApprovalChainInput): Array<{
    approverRole: OfferApproverRoleType;
    approverId: string;
    approvalOrder: number;
  }> {
    const chain: Array<{
      approverRole: OfferApproverRoleType;
      approverId: string;
      approvalOrder: number;
    }> = [];

    let order = 1;

    // 1. Always requires Hiring Manager
    chain.push({
      approverRole: 'HIRING_MANAGER',
      approverId: input.hiringManagerId,
      approvalOrder: order++,
    });

    // 2. Department Head for offers or over-budget
    if (input.departmentHeadId) {
      chain.push({
        approverRole: 'DEPARTMENT_HEAD',
        approverId: input.departmentHeadId,
        approvalOrder: order++,
      });
    }

    // 3. Finance Director required if over budget or totalComp >= 120,000
    if ((input.isOverBudget || input.totalCompensation >= 120000) && input.financeDirectorId) {
      chain.push({
        approverRole: 'FINANCE_DIRECTOR',
        approverId: input.financeDirectorId,
        approvalOrder: order++,
      });
    }

    // 4. HR Director for governance
    if (input.hrDirectorId) {
      chain.push({
        approverRole: 'HR_DIRECTOR',
        approverId: input.hrDirectorId,
        approvalOrder: order++,
      });
    }

    // 5. VP Talent required if variance > 20% or totalComp >= 200,000
    if ((input.variancePercentage > 20 || input.totalCompensation >= 200000) && input.vpTalentId) {
      chain.push({
        approverRole: 'VP_TALENT',
        approverId: input.vpTalentId,
        approvalOrder: order++,
      });
    }

    return chain;
  }

  /**
   * Evaluates the current state of approval records in the chain via Centralized Workflow Approval Engine
   */
  public static evaluateApprovalState(approvals: ApproverRecord[]): OfferApprovalEvaluationResult {
    if (approvals.length === 0) {
      return {
        isFullyApproved: true,
        isRejected: false,
        completedApprovalsCount: 0,
        totalRequiredApprovalsCount: 0,
        progressPercentage: 100,
        finalOfferStatus: 'APPROVED',
      };
    }

    const sorted = [...approvals].sort((a, b) => a.approvalOrder - b.approvalOrder);

    // Delegate step evaluation to Centralized Workflow Engine
    const evalResult = workflowApprovalEngine.evaluateStepApprovals(
      WorkflowApprovalMode.SEQUENTIAL,
      sorted.map((a) => ({
        id: a.id,
        approverId: a.approverId,
        approverRole: a.approverRole,
        decision:
          a.status === 'APPROVED'
            ? WorkflowApprovalDecision.APPROVED
            : a.status === 'REJECTED'
            ? WorkflowApprovalDecision.REJECTED
            : WorkflowApprovalDecision.PENDING,
      }))
    );

    const firstPending = sorted.find((a) => a.status === 'PENDING');

    return {
      isFullyApproved: evalResult.isApproved,
      isRejected: evalResult.isRejected,
      currentPendingRole: firstPending?.approverRole,
      currentPendingApproverId: firstPending?.approverId,
      completedApprovalsCount: evalResult.approvedCount,
      totalRequiredApprovalsCount: sorted.length,
      progressPercentage: Math.round((evalResult.approvedCount / sorted.length) * 100),
      finalOfferStatus: evalResult.isRejected
        ? 'DECLINED'
        : evalResult.isApproved
        ? 'APPROVED'
        : 'PENDING_APPROVAL',
    };
  }
}

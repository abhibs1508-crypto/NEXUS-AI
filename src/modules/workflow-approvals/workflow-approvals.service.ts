import {
  WorkflowApproval,
  WorkflowApprovalDecision,
  WorkflowAuditEventType,
  WorkflowStatus,
  WorkflowStepStatus,
} from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { workflowDelegationsRepository } from '../workflow-delegations/workflow-delegations.repository';
import {
  workflowApprovalEngine,
  workflowDelegationEngine,
  workflowNotificationEngine,
} from '../workflow-engines';
import { workflowInstancesRepository } from '../workflow-instances/workflow-instances.repository';
import { workflowNotificationsRepository } from '../workflow-notifications/workflow-notifications.repository';
import {
  workflowApprovalsRepository,
  WorkflowApprovalsRepository,
} from './workflow-approvals.repository';
import {
  PendingApprovalsFilterQuery,
  SubmitApprovalDecisionDto,
  WorkflowApprovalResult,
} from './workflow-approvals.types';

export class WorkflowApprovalsService {
  constructor(
    private readonly repository: WorkflowApprovalsRepository = workflowApprovalsRepository
  ) {}

  private async assertFeatures(organizationId: string): Promise<void> {
    const isHrms = await featuresService.isFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    if (!isHrms) {
      throw AppError.forbidden(
        ErrorCode.FEATURE_DISABLED,
        'HRMS module is required for workflow features'
      );
    }
    const isWorkflow = await featuresService.isFeatureEnabled(
      organizationId,
      FeatureFlagKey.WORKFLOW_ENGINE
    );
    if (!isWorkflow) {
      throw AppError.forbidden(
        ErrorCode.FEATURE_DISABLED,
        'WORKFLOW_ENGINE module is not enabled'
      );
    }
  }

  public async getPendingApprovals(
    organizationId: string,
    query: PendingApprovalsFilterQuery
  ): Promise<{ data: WorkflowApproval[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findPendingApprovals(organizationId, query);
  }

  public async getApprovalById(
    organizationId: string,
    approvalId: string
  ): Promise<WorkflowApproval> {
    await this.assertFeatures(organizationId);
    const approval = await this.repository.findById(approvalId);
    if (!approval || (approval as any).instance?.organizationId !== organizationId) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow approval ${approvalId} not found`
      );
    }
    return approval;
  }

  public async submitDecision(
    organizationId: string,
    approvalId: string,
    dto: SubmitApprovalDecisionDto,
    actorUserId: string,
    actorRoles: string[] = [],
    ipAddress?: string
  ): Promise<WorkflowApprovalResult> {
    await this.assertFeatures(organizationId);

    const approval = await this.getApprovalById(organizationId, approvalId);
    if (approval.decision !== WorkflowApprovalDecision.PENDING) {
      throw AppError.conflict(
        ErrorCode.CONFLICT,
        `This approval has already been decided with status '${approval.decision}'`
      );
    }

    const instance = (approval as any).instance;
    const instanceStep = (approval as any).instanceStep;

    // Verify Authorization: Approver directly, or Active Delegate, or Admin
    const isDirectApprover = approval.approverId === actorUserId;
    const isAdmin = actorRoles.some((r) =>
      ['SUPER_ADMIN', 'ORGANIZATION_OWNER', 'ADMIN', 'HR_MANAGER'].includes(r)
    );

    let isDelegated = false;
    let originalApproverId: string | undefined = undefined;

    if (!isDirectApprover && !isAdmin) {
      // Check active delegations
      const activeDelegations = await workflowDelegationsRepository.findActiveDelegationsForDelegator(
        organizationId,
        approval.approverId
      );
      const resolution = workflowDelegationEngine.resolveEffectiveApprover(
        approval.approverId,
        instance.workflowType,
        activeDelegations
      );

      if (resolution.isDelegated && resolution.effectiveApproverId === actorUserId) {
        isDelegated = true;
        originalApproverId = approval.approverId;
      } else {
        throw AppError.forbidden(
          ErrorCode.INSUFFICIENT_PERMISSIONS,
          'You are not authorized to decide this workflow approval step'
        );
      }
    }

    // 1. Record decision
    const updatedApproval = await this.repository.updateApproval(approvalId, {
      decision: dto.decision,
      comments: dto.comments,
      weight: dto.weight ?? approval.weight,
      decidedAt: new Date(),
      ipAddress,
      isDelegated,
      originalApproverId,
    });

    // 2. Evaluate Step Completion
    const allStepApprovals = (instanceStep.approvals || []).map((a: any) =>
      a.id === approvalId
        ? {
            id: a.id,
            approverId: a.approverId,
            decision: dto.decision,
            weight: dto.weight ?? a.weight,
          }
        : {
            id: a.id,
            approverId: a.approverId,
            decision: a.decision,
            weight: a.weight,
          }
    );

    const stepEvaluation = workflowApprovalEngine.evaluateStepApprovals(
      instanceStep.approvalMode,
      allStepApprovals
    );

    let stepStatus = instanceStep.status;
    let instanceStatus = instance.status;
    let isStepCompleted = false;
    let isInstanceCompleted = false;
    let isRejected = false;
    let nextStepOrder: number | undefined;

    if (stepEvaluation.isComplete) {
      isStepCompleted = true;
      stepStatus = stepEvaluation.status;
      await this.repository.updateStepStatus(instanceStep.id, stepStatus, new Date());

      // Fetch refreshed instance with all steps
      const fullInstance = await workflowInstancesRepository.findById(organizationId, instance.id);
      const instanceEvaluation = workflowApprovalEngine.evaluateInstance({
        currentStepOrder: fullInstance?.currentStepOrder || 1,
        steps: (fullInstance?.steps || []).map((s: any) => ({
          stepOrder: s.stepOrder,
          status: s.id === instanceStep.id ? stepStatus : s.status,
          approvalMode: s.approvalMode,
          approvals: s.approvals || [],
        })),
      });

      instanceStatus = instanceEvaluation.overallStatus;
      isInstanceCompleted = instanceEvaluation.isCompleted;
      isRejected = instanceEvaluation.isRejected;
      nextStepOrder = instanceEvaluation.nextStepOrder;

      await workflowInstancesRepository.updateInstanceStatus(instance.id, instanceStatus, {
        currentStepOrder: nextStepOrder ?? fullInstance?.currentStepOrder,
        ...(isInstanceCompleted && { completedAt: new Date() }),
      });

      // If next step exists, notify next approvers
      if (nextStepOrder && nextStepOrder > (fullInstance?.currentStepOrder || 1)) {
        const nextStep = (fullInstance?.steps || []).find(
          (s: any) => s.stepOrder === nextStepOrder
        );
        if (nextStep && nextStep.approvals?.length > 0) {
          await this.repository.updateStepStatus(nextStep.id, WorkflowStepStatus.IN_PROGRESS);
          for (const nextAppr of nextStep.approvals) {
            const notif = workflowNotificationEngine.createApprovalNotification({
              instanceId: instance.id,
              workflowNumber: instance.workflowNumber,
              workflowType: instance.workflowType,
              recipientId: nextAppr.approverId,
              stepName: nextStep.name,
            });
            await workflowNotificationsRepository.createNotification(notif);
          }
        }
      }
    }

    // 3. Audit trail
    await workflowInstancesRepository.recordAuditEvent({
      instanceId: instance.id,
      eventType:
        dto.decision === WorkflowApprovalDecision.APPROVED
          ? WorkflowAuditEventType.APPROVED
          : dto.decision === WorkflowApprovalDecision.REJECTED
          ? WorkflowAuditEventType.REJECTED
          : WorkflowAuditEventType.DELEGATED,
      actorId: actorUserId,
      stepOrder: instanceStep.stepOrder,
      detailsJson: {
        approvalId,
        decision: dto.decision,
        comments: dto.comments,
        isDelegated,
        stepStatus,
        instanceStatus,
      },
      ipAddress,
    });

    await workflowInstancesRepository.recordHistory({
      instanceId: instance.id,
      fromStatus: instance.status,
      toStatus: instanceStatus as WorkflowStatus,
      triggeredBy: actorUserId,
      action: `APPROVAL_${dto.decision}`,
      comment: dto.comments || `Step ${instanceStep.stepOrder} decided: ${dto.decision}`,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: `workflow_approval.${dto.decision.toLowerCase()}`,
      resource: 'workflow_approvals',
      resourceId: approvalId,
      newValue: { decision: dto.decision, stepStatus, instanceStatus },
    });

    return {
      approval: updatedApproval,
      stepStatus,
      instanceStatus,
      isStepCompleted,
      isInstanceCompleted,
      isRejected,
      nextStepOrder,
    };
  }
}

export const workflowApprovalsService = new WorkflowApprovalsService();

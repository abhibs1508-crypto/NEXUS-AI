import {
  Prisma,
  WorkflowAuditEventType,
  WorkflowInstance,
  WorkflowStatus,
  WorkflowStepStatus,
  WorkflowType,
} from '@prisma/client';
import crypto from 'crypto';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import {
  workflowApprovalEngine,
  workflowNotificationEngine,
  workflowRoutingEngine,
  workflowSlaEngine,
} from '../workflow-engines';
import { workflowNotificationsRepository } from '../workflow-notifications/workflow-notifications.repository';
import { workflowTemplatesRepository } from '../workflow-templates/workflow-templates.repository';
import {
  workflowInstancesRepository,
  WorkflowInstancesRepository,
} from './workflow-instances.repository';
import {
  AddWorkflowCommentDto,
  CancelWorkflowInstanceDto,
  CreateWorkflowInstanceDto,
  WorkflowInstanceFilterQuery,
} from './workflow-instances.types';

export class WorkflowInstancesService {
  constructor(
    private readonly repository: WorkflowInstancesRepository = workflowInstancesRepository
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

  private generateWorkflowNumber(type: WorkflowType): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `WF-${type.slice(0, 4)}-${dateStr}-${randomHex}`;
  }

  public async getInstances(
    organizationId: string,
    query: WorkflowInstanceFilterQuery
  ): Promise<{ data: WorkflowInstance[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getInstanceById(
    organizationId: string,
    id: string
  ): Promise<WorkflowInstance> {
    await this.assertFeatures(organizationId);
    const instance = await this.repository.findById(organizationId, id);
    if (!instance) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow instance with id ${id} not found`
      );
    }
    return instance;
  }

  public async getInstanceByTargetEntity(
    organizationId: string,
    targetEntity: string,
    targetEntityId: string
  ): Promise<WorkflowInstance | null> {
    await this.assertFeatures(organizationId);
    return this.repository.findByTargetEntity(organizationId, targetEntity, targetEntityId);
  }

  public async createInstance(
    organizationId: string,
    dto: CreateWorkflowInstanceDto,
    requesterUserId: string,
    ipAddress?: string
  ): Promise<WorkflowInstance> {
    await this.assertFeatures(organizationId);

    // 1. Resolve Template
    let template = dto.templateId
      ? await workflowTemplatesRepository.findById(organizationId, dto.templateId)
      : dto.templateCode
      ? await workflowTemplatesRepository.findByCode(organizationId, dto.templateCode)
      : await workflowTemplatesRepository.findDefaultByType(organizationId, dto.workflowType);

    // If no template in DB, auto-seed or create a default instance template
    if (!template) {
      const seeded = await workflowTemplatesRepository.createTemplateWithInitialVersion(
        organizationId,
        {
          code: `AUTO_${dto.workflowType}_DEFAULT`,
          name: `${dto.workflowType} System Workflow`,
          description: `Auto-generated default workflow template for ${dto.workflowType}`,
          workflowType: dto.workflowType,
          isActive: true,
          isDefault: true,
        },
        requesterUserId
      );
      template = seeded;
    }

    const version = (template as any).versions?.[0];
    if (!version) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        `Template ${template.code} has no published version`
      );
    }

    // 2. Evaluate Dynamic Routing
    const routingContext = {
      organizationId,
      workflowType: dto.workflowType,
      amount: Number(dto.payloadJson?.amount || dto.payloadJson?.salary || 0),
      salary: Number(dto.payloadJson?.salary || dto.payloadJson?.amount || 0),
      department: String(dto.payloadJson?.department || ''),
      designation: String(dto.payloadJson?.designation || ''),
      location: String(dto.payloadJson?.location || ''),
      employmentType: String(dto.payloadJson?.employmentType || ''),
      riskLevel: String(dto.payloadJson?.riskLevel || ''),
      documentClassification: String(dto.payloadJson?.documentClassification || ''),
      performanceRating: Number(dto.payloadJson?.performanceRating || 0),
      requesterId: requesterUserId,
      metadata: dto.payloadJson,
    };

    const templateSteps = version.steps || [];
    const resolvedRoute = workflowRoutingEngine.resolveRoute(
      dto.workflowType,
      routingContext,
      templateSteps.length > 0
        ? templateSteps.map((s: any) => ({
            stepOrder: s.stepOrder,
            name: s.name,
            description: s.description,
            stepType: s.stepType,
            approvalMode: s.approvalMode,
            approverRole: s.approverRole,
            approverUserId: s.approverUserId,
            requiredApprovals: s.requiredApprovals,
            weight: s.weight,
            timeoutHours: s.timeoutHours,
            conditions: s.conditions,
          }))
        : undefined
    );

    // 3. Calculate SLA
    const slaMinutes = workflowSlaEngine.getDefaultSlaMinutes(dto.workflowType);
    const slaDueAt = new Date(Date.now() + slaMinutes * 60000);
    const workflowNumber = this.generateWorkflowNumber(dto.workflowType);

    // 4. Create Instance with Steps and Initial Approvals
    const instance = await this.repository.createInstance({
      organizationId,
      templateId: template.id,
      versionId: version.id,
      workflowNumber,
      title: dto.title,
      workflowType: dto.workflowType,
      priority: dto.priority || 'MEDIUM',
      requesterId: requesterUserId,
      targetEntity: dto.targetEntity,
      targetEntityId: dto.targetEntityId,
      payloadJson: dto.payloadJson as Prisma.InputJsonValue,
      contextData: dto.contextData as Prisma.InputJsonValue,
      slaDueAt,
      steps: resolvedRoute.selectedSteps.map((s, idx) => ({
        stepOrder: s.stepOrder,
        name: s.name,
        stepType: s.stepType,
        approvalMode: s.approvalMode,
        status: idx === 0 ? WorkflowStepStatus.IN_PROGRESS : WorkflowStepStatus.PENDING,
        dueAt: s.timeoutHours ? new Date(Date.now() + s.timeoutHours * 3600000) : undefined,
        approvals: [
          {
            approverId: s.approverUserId || requesterUserId,
            approverRole: s.approverRole,
            weight: s.weight,
          },
        ],
      })),
    });

    // 5. Immutable Audit Events & History
    await this.repository.recordAuditEvent({
      instanceId: instance.id,
      eventType: WorkflowAuditEventType.CREATED,
      actorId: requesterUserId,
      stepOrder: 1,
      detailsJson: {
        workflowNumber,
        workflowType: dto.workflowType,
        targetEntity: dto.targetEntity,
        targetEntityId: dto.targetEntityId,
        routeTaken: resolvedRoute.routeTaken,
      },
      ipAddress,
    });

    await this.repository.recordAuditEvent({
      instanceId: instance.id,
      eventType: WorkflowAuditEventType.SUBMITTED,
      actorId: requesterUserId,
      stepOrder: 1,
      detailsJson: { submittedAt: new Date().toISOString() },
      ipAddress,
    });

    await this.repository.recordHistory({
      instanceId: instance.id,
      fromStatus: WorkflowStatus.DRAFT,
      toStatus: WorkflowStatus.SUBMITTED,
      triggeredBy: requesterUserId,
      action: 'WORKFLOW_SUBMITTED',
      comment: `Workflow initiated for ${dto.targetEntity} (${dto.targetEntityId})`,
    });

    // 6. Dispatch Notification to initial approvers
    try {
      const step1 = resolvedRoute.selectedSteps[0];
      if (step1 && step1.approverUserId) {
        const notif = workflowNotificationEngine.createApprovalNotification({
          instanceId: instance.id,
          workflowNumber: instance.workflowNumber,
          workflowType: instance.workflowType,
          recipientId: step1.approverUserId,
          stepName: step1.name,
          amount: Number(dto.payloadJson?.amount || 0),
        });
        await workflowNotificationsRepository.createNotification(notif);
      }
    } catch {
      // Non-blocking notification dispatch
    }

    await auditService.record({
      organizationId,
      userId: requesterUserId,
      action: 'workflow_instance.created',
      resource: 'workflow_instances',
      resourceId: instance.id,
      newValue: { workflowNumber, title: instance.title, workflowType: instance.workflowType },
    });

    return instance;
  }

  public async cancelInstance(
    organizationId: string,
    id: string,
    dto: CancelWorkflowInstanceDto,
    actorUserId: string,
    ipAddress?: string
  ): Promise<WorkflowInstance> {
    await this.assertFeatures(organizationId);
    const existing = await this.getInstanceById(organizationId, id);

    const transitionCheck = workflowApprovalEngine.validateTransition(
      existing.status,
      WorkflowStatus.CANCELLED
    );
    if (!transitionCheck.isValid) {
      throw AppError.badRequest(
        ErrorCode.BAD_REQUEST,
        transitionCheck.error || 'Cannot cancel workflow instance'
      );
    }

    const cancelled = await this.repository.updateInstanceStatus(
      id,
      WorkflowStatus.CANCELLED,
      {
        cancelledAt: new Date(),
        cancelledReason: dto.reason,
      }
    );

    await this.repository.recordAuditEvent({
      instanceId: id,
      eventType: WorkflowAuditEventType.CANCELLED,
      actorId: actorUserId,
      detailsJson: { reason: dto.reason },
      ipAddress,
    });

    await this.repository.recordHistory({
      instanceId: id,
      fromStatus: existing.status,
      toStatus: WorkflowStatus.CANCELLED,
      triggeredBy: actorUserId,
      action: 'WORKFLOW_CANCELLED',
      comment: dto.reason,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_instance.cancelled',
      resource: 'workflow_instances',
      resourceId: id,
      newValue: { reason: dto.reason },
    });

    return cancelled;
  }

  public async addComment(
    organizationId: string,
    id: string,
    dto: AddWorkflowCommentDto,
    authorUserId: string,
    authorRole?: string,
    ipAddress?: string
  ) {
    await this.assertFeatures(organizationId);
    const instance = await this.getInstanceById(organizationId, id);

    const comment = await this.repository.addComment({
      instanceId: id,
      authorId: authorUserId,
      authorRole,
      commentText: dto.commentText,
      attachmentsJson: dto.attachmentsJson as Prisma.InputJsonValue,
      mentionedUserIds: dto.mentionedUserIds,
      isInternalOnly: dto.isInternalOnly,
    });

    await this.repository.recordAuditEvent({
      instanceId: id,
      eventType: WorkflowAuditEventType.COMMENT_ADDED,
      actorId: authorUserId,
      actorRole: authorRole,
      stepOrder: instance.currentStepOrder,
      detailsJson: {
        commentId: comment.id,
        isInternalOnly: dto.isInternalOnly,
      },
      ipAddress,
    });

    return comment;
  }
}

export const workflowInstancesService = new WorkflowInstancesService();

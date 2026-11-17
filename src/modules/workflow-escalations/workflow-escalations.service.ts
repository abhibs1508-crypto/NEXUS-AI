import {
  WorkflowAuditEventType,
  WorkflowEscalation,
  WorkflowEscalationStatus,
  WorkflowStatus,
} from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { workflowEscalationEngine, workflowNotificationEngine } from '../workflow-engines';
import { workflowInstancesRepository } from '../workflow-instances/workflow-instances.repository';
import { workflowNotificationsRepository } from '../workflow-notifications/workflow-notifications.repository';
import {
  workflowEscalationsRepository,
  WorkflowEscalationsRepository,
} from './workflow-escalations.repository';
import {
  ResolveEscalationDto,
  TriggerEscalationDto,
  WorkflowEscalationFilterQuery,
} from './workflow-escalations.types';

export class WorkflowEscalationsService {
  constructor(
    private readonly repository: WorkflowEscalationsRepository = workflowEscalationsRepository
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

  public async getEscalations(
    organizationId: string,
    query: WorkflowEscalationFilterQuery
  ): Promise<{ data: WorkflowEscalation[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getEscalationById(
    organizationId: string,
    id: string
  ): Promise<WorkflowEscalation> {
    await this.assertFeatures(organizationId);
    const escalation = await this.repository.findById(id);
    if (!escalation || (escalation as any).instance?.organizationId !== organizationId) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow escalation ${id} not found`
      );
    }
    return escalation;
  }

  public async triggerEscalation(
    organizationId: string,
    dto: TriggerEscalationDto,
    actorUserId?: string,
    ipAddress?: string
  ): Promise<WorkflowEscalation> {
    await this.assertFeatures(organizationId);

    const instance = await workflowInstancesRepository.findById(organizationId, dto.instanceId);
    if (!instance) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow instance ${dto.instanceId} not found`
      );
    }

    const created = await this.repository.createEscalation(dto);

    // Update instance to ESCALATED status
    await workflowInstancesRepository.updateInstanceStatus(instance.id, WorkflowStatus.ESCALATED);

    // Audit and History
    await workflowInstancesRepository.recordAuditEvent({
      instanceId: instance.id,
      eventType: WorkflowAuditEventType.ESCALATED,
      actorId: actorUserId || 'SYSTEM',
      detailsJson: {
        escalationId: created.id,
        escalateToRole: dto.escalateToRole,
        reason: dto.reason,
      },
      ipAddress,
    });

    await workflowInstancesRepository.recordHistory({
      instanceId: instance.id,
      fromStatus: instance.status || WorkflowStatus.PENDING,
      toStatus: WorkflowStatus.ESCALATED,
      triggeredBy: actorUserId || 'SYSTEM',
      action: 'WORKFLOW_ESCALATED',
      comment: dto.reason,
    });

    // Notification
    try {
      const pendingHours = Math.floor(
        (Date.now() - new Date(instance.submittedAt).getTime()) / 3600000
      );
      const notif = workflowNotificationEngine.createEscalationNotification({
        instanceId: instance.id,
        workflowNumber: instance.workflowNumber,
        workflowType: instance.workflowType,
        recipientId: dto.escalateToUserId || instance.requesterId,
        escalateToRole: dto.escalateToRole,
        reason: dto.reason,
        pendingHours,
      });
      await workflowNotificationsRepository.createNotification(notif);
    } catch {
      // Non-blocking notification dispatch
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_escalation.triggered',
      resource: 'workflow_escalations',
      resourceId: created.id,
      newValue: {
        instanceId: instance.id,
        escalateToRole: dto.escalateToRole,
        reason: dto.reason,
      },
    });

    return created;
  }

  public async resolveEscalation(
    organizationId: string,
    id: string,
    dto: ResolveEscalationDto,
    actorUserId?: string
  ): Promise<WorkflowEscalation> {
    await this.assertFeatures(organizationId);
    const existing = await this.getEscalationById(organizationId, id);

    if (existing.status !== WorkflowEscalationStatus.TRIGGERED && existing.status !== WorkflowEscalationStatus.PENDING) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        `Cannot resolve escalation with status '${existing.status}'`
      );
    }

    const resolved = await this.repository.resolveEscalation(id, dto.notes);

    // Restore instance status from ESCALATED back to IN_REVIEW or PENDING
    await workflowInstancesRepository.updateInstanceStatus(
      existing.instanceId,
      WorkflowStatus.IN_REVIEW
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_escalation.resolved',
      resource: 'workflow_escalations',
      resourceId: id,
      newValue: { notes: dto.notes },
    });

    return resolved;
  }

  /**
   * Run automated escalation ladder scan over pending instances
   */
  public async evaluatePendingInstances(
    organizationId: string,
    actorUserId?: string
  ): Promise<{ evaluated: number; escalated: number }> {
    await this.assertFeatures(organizationId);

    const pending = await workflowInstancesRepository.findMany(organizationId, {
      status: WorkflowStatus.PENDING,
      limit: 100,
    });

    let escalatedCount = 0;
    const now = new Date();

    for (const inst of pending.data) {
      const pendingMinutes = workflowEscalationEngine.calculatePendingMinutes(
        new Date(inst.submittedAt),
        now
      );

      const action = workflowEscalationEngine.evaluateEscalation({
        instanceId: inst.id,
        submittedAt: new Date(inst.submittedAt),
        currentPendingDurationMinutes: pendingMinutes,
      });

      if (action) {
        await this.triggerEscalation(
          organizationId,
          {
            instanceId: inst.id,
            escalateToRole: action.escalateToRole,
            reason: action.reason,
            escalationType: action.escalationType,
            triggerAfterMinutes: action.thresholdMinutes,
          },
          actorUserId
        );
        escalatedCount++;
      }
    }

    return { evaluated: pending.data.length, escalated: escalatedCount };
  }
}

export const workflowEscalationsService = new WorkflowEscalationsService();

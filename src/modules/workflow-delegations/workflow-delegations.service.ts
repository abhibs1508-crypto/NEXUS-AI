import { WorkflowDelegation, WorkflowDelegationStatus } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { workflowDelegationEngine } from '../workflow-engines';
import {
  workflowDelegationsRepository,
  WorkflowDelegationsRepository,
} from './workflow-delegations.repository';
import {
  CreateWorkflowDelegationDto,
  RevokeWorkflowDelegationDto,
  WorkflowDelegationFilterQuery,
} from './workflow-delegations.types';

export class WorkflowDelegationsService {
  constructor(
    private readonly repository: WorkflowDelegationsRepository = workflowDelegationsRepository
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

  public async getDelegations(
    organizationId: string,
    query: WorkflowDelegationFilterQuery
  ): Promise<{ data: WorkflowDelegation[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getDelegationById(
    organizationId: string,
    id: string
  ): Promise<WorkflowDelegation> {
    await this.assertFeatures(organizationId);
    const delegation = await this.repository.findById(organizationId, id);
    if (!delegation) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow delegation ${id} not found`
      );
    }
    return delegation;
  }

  public async createDelegation(
    organizationId: string,
    dto: CreateWorkflowDelegationDto,
    actorUserId: string
  ): Promise<WorkflowDelegation> {
    await this.assertFeatures(organizationId);

    const delegatorId = dto.delegatorId || actorUserId;
    if (delegatorId === dto.delegateId) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        'Cannot delegate workflow approvals to yourself'
      );
    }

    const dateValidation = workflowDelegationEngine.validateDelegationDates(
      dto.startDate,
      dto.endDate
    );
    if (!dateValidation.isValid) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        dateValidation.error || 'Invalid delegation date range'
      );
    }

    const created = await this.repository.createDelegation(
      organizationId,
      delegatorId,
      dto
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_delegation.created',
      resource: 'workflow_delegations',
      resourceId: created.id,
      newValue: {
        delegatorId,
        delegateId: dto.delegateId,
        startDate: dto.startDate,
        endDate: dto.endDate,
        workflowType: dto.workflowType,
      },
    });

    return created;
  }

  public async revokeDelegation(
    organizationId: string,
    id: string,
    dto: RevokeWorkflowDelegationDto,
    actorUserId: string
  ): Promise<WorkflowDelegation> {
    await this.assertFeatures(organizationId);
    const existing = await this.getDelegationById(organizationId, id);

    if (existing.status !== WorkflowDelegationStatus.ACTIVE) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        `Cannot revoke delegation with status '${existing.status}'`
      );
    }

    const revoked = await this.repository.revokeDelegation(id, dto.reason);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_delegation.revoked',
      resource: 'workflow_delegations',
      resourceId: id,
      newValue: { reason: dto.reason },
    });

    return revoked;
  }
}

export const workflowDelegationsService = new WorkflowDelegationsService();

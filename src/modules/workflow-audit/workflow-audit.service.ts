import { WorkflowAuditEvent } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { workflowAuditRepository, WorkflowAuditRepository } from './workflow-audit.repository';
import { WorkflowAuditFilterQuery } from './workflow-audit.types';

export class WorkflowAuditService {
  constructor(
    private readonly repository: WorkflowAuditRepository = workflowAuditRepository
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

  public async getAuditEvents(
    organizationId: string,
    query: WorkflowAuditFilterQuery
  ): Promise<{ data: WorkflowAuditEvent[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getAuditEventById(
    organizationId: string,
    id: string
  ): Promise<WorkflowAuditEvent> {
    await this.assertFeatures(organizationId);
    const event = await this.repository.findById(organizationId, id);
    if (!event) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow audit event ${id} not found`
      );
    }
    return event;
  }
}

export const workflowAuditService = new WorkflowAuditService();

import { WorkflowStep } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { workflowStepsRepository, WorkflowStepsRepository } from './workflow-steps.repository';
import { CreateStepDto, UpdateStepDto } from './workflow-steps.types';

export class WorkflowStepsService {
  constructor(
    private readonly repository: WorkflowStepsRepository = workflowStepsRepository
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

  public async getStepsByVersionId(
    organizationId: string,
    versionId: string
  ): Promise<WorkflowStep[]> {
    await this.assertFeatures(organizationId);
    return this.repository.findByVersionId(versionId);
  }

  public async getStepById(
    organizationId: string,
    id: string
  ): Promise<WorkflowStep> {
    await this.assertFeatures(organizationId);
    const step = await this.repository.findById(id);
    if (!step || (step as any).version?.template?.organizationId !== organizationId) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow step ${id} not found`
      );
    }
    return step;
  }

  public async createStep(
    organizationId: string,
    dto: CreateStepDto,
    actorUserId?: string
  ): Promise<WorkflowStep> {
    await this.assertFeatures(organizationId);

    const created = await this.repository.createStep(dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_step.created',
      resource: 'workflow_steps',
      resourceId: created.id,
      newValue: { name: created.name, stepOrder: created.stepOrder },
    });

    return created;
  }

  public async updateStep(
    organizationId: string,
    id: string,
    dto: UpdateStepDto,
    actorUserId?: string
  ): Promise<WorkflowStep> {
    await this.assertFeatures(organizationId);
    await this.getStepById(organizationId, id);

    const updated = await this.repository.updateStep(id, dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_step.updated',
      resource: 'workflow_steps',
      resourceId: id,
      newValue: dto,
    });

    return updated;
  }

  public async deleteStep(
    organizationId: string,
    id: string,
    actorUserId?: string
  ): Promise<WorkflowStep> {
    await this.assertFeatures(organizationId);
    await this.getStepById(organizationId, id);

    const deleted = await this.repository.deleteStep(id);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_step.deleted',
      resource: 'workflow_steps',
      resourceId: id,
    });

    return deleted;
  }
}

export const workflowStepsService = new WorkflowStepsService();

import { WorkflowAssignment, WorkflowInstanceStep } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import {
  workflowInstanceStepsRepository,
  WorkflowInstanceStepsRepository,
} from './workflow-instance-steps.repository';
import { AssignStepDto } from './workflow-instance-steps.types';

export class WorkflowInstanceStepsService {
  constructor(
    private readonly repository: WorkflowInstanceStepsRepository = workflowInstanceStepsRepository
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

  public async getStepsByInstanceId(
    organizationId: string,
    instanceId: string
  ): Promise<WorkflowInstanceStep[]> {
    await this.assertFeatures(organizationId);
    return this.repository.findByInstanceId(instanceId);
  }

  public async getStepById(
    organizationId: string,
    id: string
  ): Promise<WorkflowInstanceStep> {
    await this.assertFeatures(organizationId);
    const step = await this.repository.findById(id);
    if (!step || (step as any).instance?.organizationId !== organizationId) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow instance step ${id} not found`
      );
    }
    return step;
  }

  public async assignStep(
    organizationId: string,
    stepId: string,
    dto: AssignStepDto
  ): Promise<WorkflowAssignment> {
    await this.assertFeatures(organizationId);
    const step = await this.getStepById(organizationId, stepId);

    return this.repository.createAssignment(step.instanceId, stepId, dto);
  }

  public async claimAssignment(
    organizationId: string,
    stepId: string,
    assignmentId: string
  ): Promise<WorkflowAssignment> {
    await this.assertFeatures(organizationId);
    await this.getStepById(organizationId, stepId);

    return this.repository.claimAssignment(assignmentId);
  }
}

export const workflowInstanceStepsService = new WorkflowInstanceStepsService();

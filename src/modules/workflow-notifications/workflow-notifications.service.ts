import { WorkflowNotification } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import {
  workflowNotificationsRepository,
  WorkflowNotificationsRepository,
} from './workflow-notifications.repository';
import {
  CreateNotificationDto,
  WorkflowNotificationFilterQuery,
} from './workflow-notifications.types';

export class WorkflowNotificationsService {
  constructor(
    private readonly repository: WorkflowNotificationsRepository = workflowNotificationsRepository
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

  public async getNotifications(
    organizationId: string,
    query: WorkflowNotificationFilterQuery
  ): Promise<{ data: WorkflowNotification[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async markAsRead(
    organizationId: string,
    id: string
  ): Promise<WorkflowNotification> {
    await this.assertFeatures(organizationId);
    const notif = await this.repository.findById(organizationId, id);
    if (!notif) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow notification ${id} not found`
      );
    }
    return this.repository.markAsRead(id);
  }

  public async markAllAsRead(
    organizationId: string,
    recipientId: string
  ): Promise<{ count: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.markAllAsRead(recipientId);
  }

  public async createNotification(
    dto: CreateNotificationDto
  ): Promise<WorkflowNotification> {
    return this.repository.createNotification(dto);
  }
}

export const workflowNotificationsService = new WorkflowNotificationsService();

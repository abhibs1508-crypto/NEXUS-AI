import { WorkflowNotification, WorkflowNotificationType } from '@prisma/client';

export interface WorkflowNotificationFilterQuery {
  page?: number;
  limit?: number;
  recipientId?: string;
  isRead?: boolean;
  notificationType?: WorkflowNotificationType;
}

export interface CreateNotificationDto {
  instanceId: string;
  recipientId: string;
  notificationType: WorkflowNotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export type { WorkflowNotification };

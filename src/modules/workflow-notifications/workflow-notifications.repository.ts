import { Prisma, WorkflowNotification } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateNotificationDto,
  WorkflowNotificationFilterQuery,
} from './workflow-notifications.types';

export class WorkflowNotificationsRepository {
  public async findMany(
    organizationId: string,
    query: WorkflowNotificationFilterQuery
  ): Promise<{ data: WorkflowNotification[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowNotificationWhereInput = {
      instance: { organizationId },
      ...(query.recipientId && { recipientId: query.recipientId }),
      ...(query.isRead !== undefined && { isRead: query.isRead }),
      ...(query.notificationType && { notificationType: query.notificationType }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowNotification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { sentAt: 'desc' },
        include: {
          instance: true,
        },
      }),
      prisma.workflowNotification.count({ where }),
    ]);

    return { data, total };
  }

  public async findById(
    organizationId: string,
    id: string
  ): Promise<WorkflowNotification | null> {
    return prisma.workflowNotification.findFirst({
      where: {
        id,
        instance: { organizationId },
      },
    });
  }

  public async createNotification(dto: CreateNotificationDto): Promise<WorkflowNotification> {
    return prisma.workflowNotification.create({
      data: {
        instanceId: dto.instanceId,
        recipientId: dto.recipientId,
        notificationType: dto.notificationType,
        title: dto.title,
        message: dto.message,
        metadataJson: dto.metadata as Prisma.InputJsonValue,
      },
    });
  }

  public async markAsRead(id: string): Promise<WorkflowNotification> {
    return prisma.workflowNotification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  public async markAllAsRead(recipientId: string): Promise<{ count: number }> {
    return prisma.workflowNotification.updateMany({
      where: { recipientId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }
}

export const workflowNotificationsRepository = new WorkflowNotificationsRepository();

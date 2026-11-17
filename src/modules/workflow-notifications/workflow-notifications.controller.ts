import { Request, Response, NextFunction } from 'express';
import {
  workflowNotificationsService,
  WorkflowNotificationsService,
} from './workflow-notifications.service';
import { workflowNotificationFilterQuerySchema } from './workflow-notifications.validation';

export class WorkflowNotificationsController {
  constructor(
    private readonly service: WorkflowNotificationsService = workflowNotificationsService
  ) {}

  public getNotifications = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowNotificationFilterQuerySchema.parse(req.query);
      const recipientId = query.recipientId || req.user!.userId;
      const result = await this.service.getNotifications(organizationId, {
        ...query,
        recipientId,
      });
      res.status(200).json({
        success: true,
        data: result.data,
        meta: {
          total: result.total,
          page: query.page ?? 1,
          limit: query.limit ?? 20,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  public markAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.markAsRead(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public markAllAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const recipientId = req.user!.userId;
      const data = await this.service.markAllAsRead(organizationId, recipientId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowNotificationsController = new WorkflowNotificationsController();

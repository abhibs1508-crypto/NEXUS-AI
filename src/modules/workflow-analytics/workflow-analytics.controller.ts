import { Request, Response, NextFunction } from 'express';
import {
  workflowAnalyticsService,
  WorkflowAnalyticsService,
} from './workflow-analytics.service';

export class WorkflowAnalyticsController {
  constructor(
    private readonly service: WorkflowAnalyticsService = workflowAnalyticsService
  ) {}

  public getDashboard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const data = await this.service.getDashboardMetrics(organizationId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public captureSnapshot = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const data = await this.service.captureSnapshot(
        organizationId,
        req.user?.userId
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getSnapshots = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const limit = req.query.limit ? Number(req.query.limit) : 30;
      const data = await this.service.getSnapshots(organizationId, limit);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowAnalyticsController = new WorkflowAnalyticsController();

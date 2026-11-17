import { Request, Response } from 'express';
import { engagementAnalyticsService } from './engagement-analytics.service';

export class EngagementAnalyticsController {
  public getDashboard = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const dashboard = await engagementAnalyticsService.getDashboardMetrics(orgId);
    res.json({
      success: true,
      data: dashboard,
    });
  };

  public createSnapshot = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const snapshot = await engagementAnalyticsService.snapshotAnalytics(orgId);
    res.status(201).json({
      success: true,
      data: snapshot,
    });
  };
}

export const engagementAnalyticsController = new EngagementAnalyticsController();

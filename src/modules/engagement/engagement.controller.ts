import { Request, Response } from 'express';
import { engagementService } from './engagement.service';

export class EngagementController {
  public getMyScore = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const departmentId = (req.user as any).departmentId;

    const score = await engagementService.calculateUserScore(orgId, userId, departmentId);
    res.json({
      success: true,
      data: score,
    });
  };

  public getUserScore = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const score = await engagementService.getUserScore(orgId, req.params.userId);
    res.json({
      success: true,
      data: score,
    });
  };

  public getOrganizationOverview = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const overview = await engagementService.getOrganizationOverview(orgId);
    res.json({
      success: true,
      data: overview,
    });
  };
}

export const engagementController = new EngagementController();

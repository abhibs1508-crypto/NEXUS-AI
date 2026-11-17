import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { learningAnalyticsService } from './learning-analytics.service';

export class LearningAnalyticsController {
  public async getSummary(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const summary = await learningAnalyticsService.getSummary(orgId);
    sendSuccess(res, 'Learning analytics summary retrieved successfully', summary);
  }

  public async getComplianceAudit(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const auditReport = await learningAnalyticsService.getComplianceAudit(orgId);
    sendSuccess(res, 'Training compliance audit report retrieved successfully', auditReport);
  }

  public async getDepartmentBreakdown(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const departments = await learningAnalyticsService.getDepartmentBreakdown(orgId);
    sendSuccess(res, 'Department learning metrics retrieved successfully', departments);
  }
}

export const learningAnalyticsController = new LearningAnalyticsController();

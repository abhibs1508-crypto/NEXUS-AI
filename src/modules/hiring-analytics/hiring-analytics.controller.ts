import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { hiringAnalyticsService } from './hiring-analytics.service';

export class HiringAnalyticsController {
  public async getSummary(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const summary = await hiringAnalyticsService.getSummary(orgId);
    sendSuccess(res, 'Hiring analytics summary retrieved successfully', summary);
  }

  // GET /api/v1/hiring-analytics/forecast (Mandatory Enhancement 5)
  public async getForecast(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const horizon = Number(req.query.horizonDays ?? 90) as 30 | 60 | 90 | 180;
    const forecast = await hiringAnalyticsService.getRecruitmentForecast(orgId, horizon);
    sendSuccess(res, 'Recruitment forecast retrieved successfully', forecast);
  }

  public async getVelocity(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const velocity = await hiringAnalyticsService.getPipelineVelocity(orgId);
    sendSuccess(res, 'Pipeline velocity retrieved successfully', velocity);
  }
}

export const hiringAnalyticsController = new HiringAnalyticsController();

import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { performanceService, PerformanceService } from './performance.service';
import { CreatePromotionRecommendationDto, UpdatePromotionStatusDto } from './performance.types';

export class PerformanceController {
  constructor(private readonly service: PerformanceService = performanceService) {}

  public getSummary = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.getSummary(organizationId);
    sendSuccess(res, 'Performance summary retrieved successfully', result);
  };

  public getPromotionReadinessList = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.getPromotionReadinessList(organizationId);
    sendSuccess(res, 'Promotion readiness candidates retrieved successfully', result);
  };

  public createPromotionRecommendation = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const recommenderId = req.user!.userId;
    const body = req.body as CreatePromotionRecommendationDto;
    const result = await this.service.createPromotionRecommendation(organizationId, recommenderId, body);
    sendSuccess(res, 'Promotion recommendation created successfully', result, 201);
  };

  public updatePromotionStatus = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as UpdatePromotionStatusDto;
    const result = await this.service.updatePromotionStatus(organizationId, id, body);
    sendSuccess(res, 'Promotion recommendation status updated successfully', result);
  };
}

export const performanceController = new PerformanceController();

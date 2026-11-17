import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { reviewsService, ReviewsService } from './reviews.service';
import {
  CreateReviewCycleDto,
  SubmitManagerReviewDto,
  SubmitSelfAssessmentDto,
} from './reviews.types';

export class ReviewsController {
  constructor(private readonly service: ReviewsService = reviewsService) {}

  public createCycle = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as CreateReviewCycleDto;
    const result = await this.service.createCycle(organizationId, body);
    sendSuccess(res, 'Review cycle created successfully', result, 201);
  };

  public listCycles = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listCycles(organizationId);
    sendSuccess(res, 'Review cycles retrieved successfully', result);
  };

  public startCycle = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const result = await this.service.startCycle(organizationId, id);
    sendSuccess(res, 'Review cycle started successfully', result);
  };

  public submitSelfAssessment = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as SubmitSelfAssessmentDto;
    const result = await this.service.submitSelfAssessment(organizationId, id, body);
    sendSuccess(res, 'Self assessment submitted successfully', result);
  };

  public submitManagerReview = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as SubmitManagerReviewDto;
    const result = await this.service.submitManagerReview(organizationId, id, body);
    sendSuccess(res, 'Manager review submitted successfully', result);
  };

  public getPerformanceReview = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const result = await this.service.getPerformanceReview(organizationId, id);
    sendSuccess(res, 'Performance review retrieved successfully', result);
  };
}

export const reviewsController = new ReviewsController();

import { Request, Response, NextFunction } from 'express';
import { PromotionIntelligenceService } from './promotion-intelligence.service';
import { sendSuccess } from '../../../core/utils/response.util';

export class PromotionIntelligenceController {
  private readonly promotionService: PromotionIntelligenceService;

  constructor(promotionService?: PromotionIntelligenceService) {
    this.promotionService = promotionService ?? new PromotionIntelligenceService();
  }

  public assessPromotionReadiness = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.promotionService.assessPromotionReadiness(
        organizationId,
        userId,
        req.body
      );
      sendSuccess(res, 'Promotion readiness assessment completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getLatestEmployeeAssessment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const employeeId = req.params.id;
      const result = await this.promotionService.getLatestEmployeeAssessment(
        organizationId,
        employeeId
      );
      sendSuccess(res, 'Latest promotion readiness assessment retrieved successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public generateCareerPath = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.promotionService.generateCareerPath(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Career path recommendation generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public evaluateInternalMobility = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.promotionService.evaluateInternalMobility(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Internal mobility recommendation generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public evaluateSuccessionPlanning = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.promotionService.evaluateSuccessionPlanning(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Succession pipeline evaluation completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public evaluateLeadershipReadiness = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.promotionService.evaluateLeadershipReadiness(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Leadership readiness evaluation completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getAssessmentHistory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const employeeId = req.query.employeeId as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const history = await this.promotionService.getAssessmentHistory(
        organizationId,
        employeeId,
        limit
      );
      sendSuccess(res, 'Promotion assessment history retrieved successfully', history, 200);
    } catch (error) {
      next(error);
    }
  };

  public submitFeedback = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const feedback = await this.promotionService.submitFeedback(
        organizationId,
        userId,
        req.body
      );
      sendSuccess(res, 'Promotion assessment feedback submitted successfully', feedback, 201);
    } catch (error) {
      next(error);
    }
  };
}

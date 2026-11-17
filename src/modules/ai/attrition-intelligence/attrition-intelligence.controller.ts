import { Request, Response, NextFunction } from 'express';
import { AttritionIntelligenceService } from './attrition-intelligence.service';
import { sendSuccess } from '../../../core/utils/response.util';

export class AttritionIntelligenceController {
  private readonly attritionService: AttritionIntelligenceService;

  constructor(attritionService?: AttritionIntelligenceService) {
    this.attritionService = attritionService ?? new AttritionIntelligenceService();
  }

  public assessAttritionRisk = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.attritionService.assessAttritionRisk(
        organizationId,
        userId,
        req.body
      );
      sendSuccess(res, 'Attrition risk assessment completed successfully', result, 200);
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
      const result = await this.attritionService.getLatestEmployeeAssessment(
        organizationId,
        employeeId
      );
      sendSuccess(res, 'Latest attrition assessment retrieved successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public generateRetentionPlan = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.attritionService.generateRetentionPlan(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Retention plan generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public evaluateDepartmentRisk = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.attritionService.evaluateDepartmentRisk(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Department attrition risk analytics computed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public createRetentionIntervention = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.attritionService.createRetentionIntervention(
        organizationId,
        userId,
        req.body
      );
      sendSuccess(res, 'Retention intervention created successfully', result, 201);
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
      const history = await this.attritionService.getAssessmentHistory(
        organizationId,
        employeeId,
        limit
      );
      sendSuccess(res, 'Attrition assessment history retrieved successfully', history, 200);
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
      const feedback = await this.attritionService.submitFeedback(
        organizationId,
        userId,
        req.body
      );
      sendSuccess(res, 'Attrition assessment feedback submitted successfully', feedback, 201);
    } catch (error) {
      next(error);
    }
  };
}

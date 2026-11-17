import { Request, Response, NextFunction } from 'express';
import { ExecutiveCopilotService } from './executive-copilot.service';
import { sendSuccess } from '../../../../core/utils/response.util';

export class ExecutiveCopilotController {
  private readonly executiveService: ExecutiveCopilotService;

  constructor(executiveService?: ExecutiveCopilotService) {
    this.executiveService = executiveService ?? new ExecutiveCopilotService();
  }

  public chat = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.executiveService.chat(
        organizationId,
        userId,
        req.body
      );
      sendSuccess(res, 'Executive Workforce Copilot responded successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getDashboard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.executiveService.getDashboardMetrics(organizationId);
      sendSuccess(res, 'Executive dashboard metrics retrieved successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getOrganizationHealth = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.executiveService.evaluateOrganizationHealth(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Organization health assessment completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getWorkforceRisk = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.executiveService.evaluateWorkforceRisk(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Workforce risk evaluation completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getTalentGap = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.executiveService.evaluateTalentGap(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Talent gap analysis completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getSuccession = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const dto = {
        departmentId: (req.query.departmentId as string) ?? req.body?.departmentId,
        criticalOnly: req.query.criticalOnly ? req.query.criticalOnly === 'true' : req.body?.criticalOnly,
      };
      const result = await this.executiveService.evaluateSuccession(
        organizationId,
        dto
      );
      sendSuccess(res, 'Executive succession bench evaluation completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getPromotionPipeline = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const dto = {
        departmentId: (req.query.departmentId as string) ?? req.body?.departmentId,
        readinessTier: (req.query.readinessTier as string) ?? req.body?.readinessTier,
      };
      const result = await this.executiveService.getPromotionPipeline(
        organizationId,
        dto
      );
      sendSuccess(res, 'Executive promotion pipeline forecast retrieved successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getStrategy = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.executiveService.generateStrategy(
        organizationId,
        req.body
      );
      sendSuccess(res, 'Workforce strategy recommendations generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getHistory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const history = await this.executiveService.getExecutiveHistory(
        organizationId,
        userId,
        limit
      );
      sendSuccess(res, 'Executive conversation history retrieved successfully', history, 200);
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
      const data = {
        queryId: (req.params.queryId as string) ?? req.body.queryId,
        rating: req.body.rating ?? (req.body.isHelpful ? 5 : 1),
        comments: req.body.comments ?? req.body.feedbackNotes,
      };
      const feedback = await this.executiveService.submitFeedback(
        organizationId,
        userId,
        data
      );
      sendSuccess(res, 'Executive copilot feedback recorded successfully', feedback, 200);
    } catch (error) {
      next(error);
    }
  };
}

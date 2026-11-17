import { Request, Response, NextFunction } from 'express';
import { CopilotOrchestratorService } from './hr-copilot.service';
import { sendSuccess } from '../../../../core/utils/response.util';

export class HrCopilotController {
  private readonly orchestratorService: CopilotOrchestratorService;

  constructor(orchestratorService?: CopilotOrchestratorService) {
    this.orchestratorService = orchestratorService ?? new CopilotOrchestratorService();
  }

  public chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.orchestratorService.chat(organizationId, userId, req.body);
      sendSuccess(res, 'HR Copilot responded successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getEmployeeSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.orchestratorService.generateEmployeeSummary(organizationId, userId, req.body);
      sendSuccess(res, 'Employee summary generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getDevelopmentPlan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.orchestratorService.generateDevelopmentPlan(organizationId, userId, req.body);
      sendSuccess(res, 'Development plan generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getTrainingRecommendations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.orchestratorService.getTrainingRecommendations(organizationId, userId, req.body);
      sendSuccess(res, 'Training recommendations generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const history = await this.orchestratorService.getUserHistory(organizationId, userId, limit);
      sendSuccess(res, 'Copilot conversation history retrieved successfully', history, 200);
    } catch (error) {
      next(error);
    }
  };

  public getSuggestions = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const suggestions = this.orchestratorService.getSuggestions();
      sendSuccess(res, 'Auto suggestions retrieved successfully', suggestions, 200);
    } catch (error) {
      next(error);
    }
  };

  public submitFeedback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const feedback = await this.orchestratorService.submitFeedback(userId, req.body);
      sendSuccess(res, 'Copilot feedback submitted successfully', feedback, 201);
    } catch (error) {
      next(error);
    }
  };
}

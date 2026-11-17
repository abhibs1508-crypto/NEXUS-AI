import { Request, Response, NextFunction } from 'express';
import { RecruiterCopilotService } from './recruiter-copilot.service';
import { sendSuccess } from '../../../../core/utils/response.util';

export class RecruiterCopilotController {
  private readonly recruiterService: RecruiterCopilotService;

  constructor(recruiterService?: RecruiterCopilotService) {
    this.recruiterService = recruiterService ?? new RecruiterCopilotService();
  }

  public chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const result = await this.recruiterService.chat(organizationId, userId, req.body);
      sendSuccess(res, 'Recruiter Copilot responded successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getResumeSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.recruiterService.getResumeSummary(organizationId, req.body);
      sendSuccess(res, 'Resume intelligence analysis generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public matchCandidate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.recruiterService.matchCandidate(organizationId, req.body);
      sendSuccess(res, 'Candidate matching and skill gap evaluation completed', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public generateInterviewQuestions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.recruiterService.generateInterviewQuestions(organizationId, req.body);
      sendSuccess(res, 'Interview questions generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public compareCandidates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.recruiterService.compareCandidates(organizationId, req.body);
      sendSuccess(res, 'Candidate comparison completed successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getHiringRecommendation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const result = await this.recruiterService.getHiringRecommendation(organizationId, req.body);
      sendSuccess(res, 'Hiring recommendation generated successfully', result, 200);
    } catch (error) {
      next(error);
    }
  };

  public getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId;
      const userId = req.user!.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const history = await this.recruiterService.getUserHistory(organizationId, userId, limit);
      sendSuccess(res, 'Recruiter conversation history retrieved successfully', history, 200);
    } catch (error) {
      next(error);
    }
  };

  public getSuggestions = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const suggestions = this.recruiterService.getSuggestions();
      sendSuccess(res, 'Auto suggestions retrieved successfully', suggestions, 200);
    } catch (error) {
      next(error);
    }
  };

  public submitFeedback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const feedback = await this.recruiterService.submitFeedback(userId, req.body);
      sendSuccess(res, 'Recruiter feedback submitted successfully', feedback, 201);
    } catch (error) {
      next(error);
    }
  };
}

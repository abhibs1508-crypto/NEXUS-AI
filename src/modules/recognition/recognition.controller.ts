import { Request, Response } from 'express';
import { recognitionService } from './recognition.service';
import { createCategorySchema, createNominationSchema, grantRecognitionSchema, reviewNominationSchema } from './recognition.validation';

export class RecognitionController {
  public grantRecognition = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = grantRecognitionSchema.parse(req.body);

    const award = await recognitionService.grantRecognition(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: award,
    });
  };

  public listAwards = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      receiverId: req.query.receiverId as string,
      giverId: req.query.giverId as string,
      recognitionType: req.query.recognitionType as any,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await recognitionService.listAwards(orgId, query);
    res.json({
      success: true,
      data: result.items,
      pagination: {
        total: result.total,
        page: query.page,
        limit: query.limit,
      },
    });
  };

  public getAwardById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const award = await recognitionService.getAwardById(orgId, req.params.id);
    res.json({
      success: true,
      data: award,
    });
  };

  public getLeaderboard = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const leaderboard = await recognitionService.getLeaderboard(orgId);
    res.json({
      success: true,
      data: leaderboard,
    });
  };

  public createNomination = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createNominationSchema.parse(req.body);

    const nomination = await recognitionService.createNomination(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: nomination,
    });
  };

  public reviewNomination = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = reviewNominationSchema.parse(req.body);

    const nomination = await recognitionService.reviewNomination(orgId, req.params.id, userId, validated);
    res.json({
      success: true,
      data: nomination,
    });
  };

  public createCategory = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const validated = createCategorySchema.parse(req.body);

    const category = await recognitionService.createCategory(orgId, validated);
    res.status(201).json({
      success: true,
      data: category,
    });
  };

  public listCategories = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const categories = await recognitionService.listCategories(orgId);
    res.json({
      success: true,
      data: categories,
    });
  };

  public getPerformanceImpact = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const employeeId = req.params.employeeId;
    const impact = await recognitionService.getPerformanceReviewImpact(orgId, employeeId);
    res.json({
      success: true,
      data: impact,
    });
  };
}

export const recognitionController = new RecognitionController();

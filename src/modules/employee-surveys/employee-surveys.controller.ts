import { Request, Response } from 'express';
import { employeeSurveysService } from './employee-surveys.service';
import { createSurveySchema, submitSurveyResponseSchema } from './employee-surveys.validation';

export class EmployeeSurveysController {
  public createSurvey = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createSurveySchema.parse(req.body);

    const survey = await employeeSurveysService.createSurvey(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: survey,
    });
  };

  public listSurveys = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      surveyType: req.query.surveyType as any,
      status: req.query.status as any,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await employeeSurveysService.listSurveys(orgId, query);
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

  public getSurveyById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const survey = await employeeSurveysService.getSurveyById(orgId, req.params.id);
    res.json({
      success: true,
      data: survey,
    });
  };

  public submitResponse = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const departmentId = (req.user as any).departmentId || null;
    const validated = submitSurveyResponseSchema.parse(req.body);

    const response = await employeeSurveysService.submitResponse(orgId, req.params.id, userId, departmentId, validated);
    res.status(201).json({
      success: true,
      data: response,
    });
  };

  public getAnalytics = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const analytics = await employeeSurveysService.getSurveyAnalytics(orgId, req.params.id);
    res.json({
      success: true,
      data: analytics,
    });
  };
}

export const employeeSurveysController = new EmployeeSurveysController();

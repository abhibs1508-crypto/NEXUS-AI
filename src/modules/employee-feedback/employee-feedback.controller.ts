import { Request, Response } from 'express';
import { employeeFeedbackService } from './employee-feedback.service';
import { actionFeedbackSchema, submitFeedbackSchema } from './employee-feedback.validation';

export class EmployeeFeedbackController {
  public submitFeedback = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = submitFeedbackSchema.parse(req.body);

    const feedback = await employeeFeedbackService.submitFeedback(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: feedback,
    });
  };

  public listFeedback = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      feedbackType: req.query.feedbackType as any,
      category: req.query.category as string,
      status: req.query.status as string,
      recipientId: req.query.recipientId as string,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await employeeFeedbackService.listFeedback(orgId, query);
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

  public getFeedbackById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const feedback = await employeeFeedbackService.getFeedbackById(orgId, req.params.id);
    res.json({
      success: true,
      data: feedback,
    });
  };

  public actionFeedback = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const validated = actionFeedbackSchema.parse(req.body);

    const feedback = await employeeFeedbackService.actionFeedback(orgId, req.params.id, validated);
    res.json({
      success: true,
      data: feedback,
    });
  };
}

export const employeeFeedbackController = new EmployeeFeedbackController();

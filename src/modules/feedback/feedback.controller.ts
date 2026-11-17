import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { feedbackService, FeedbackService } from './feedback.service';
import { CreateFeedbackRequestDto, SubmitFeedbackResponseDto } from './feedback.types';

export class FeedbackController {
  constructor(private readonly service: FeedbackService = feedbackService) {}

  public requestFeedback = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as CreateFeedbackRequestDto;
    const result = await this.service.requestFeedback(organizationId, body);
    sendSuccess(res, 'Feedback requested successfully', result, 201);
  };

  public submitFeedback = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as SubmitFeedbackResponseDto;
    const result = await this.service.submitFeedback(organizationId, body);
    sendSuccess(res, 'Feedback submitted successfully', result, 201);
  };

  public getEmployeeFeedback = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { employeeId } = req.params;
    const result = await this.service.getEmployeeFeedback(organizationId, employeeId);
    sendSuccess(res, 'Employee feedback retrieved successfully', result);
  };
}

export const feedbackController = new FeedbackController();

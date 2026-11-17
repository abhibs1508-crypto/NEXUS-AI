import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { interviewsService } from './interviews.service';
import { InterviewFilterQuery } from './interviews.types';

export class InterviewsController {
  public async schedule(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const interview = await interviewsService.scheduleInterview(orgId, req.body, actorUserId);
    sendSuccess(res, 'Interview scheduled successfully', interview, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const interview = await interviewsService.getInterviewById(orgId, req.params.id);
    sendSuccess(res, 'Interview retrieved successfully', interview);
  }

  public async submitFeedback(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const panelMemberEmployeeId = req.body.panelMemberEmployeeId || req.user!.userId;
    const feedback = await interviewsService.submitFeedback(
      orgId,
      req.params.id,
      panelMemberEmployeeId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Interview scorecard feedback submitted successfully', feedback);
  }

  public async getConsensus(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const consensus = await interviewsService.getConsensus(orgId, req.params.id);
    sendSuccess(res, 'Interview consensus retrieved successfully', consensus);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await interviewsService.listInterviews(orgId, req.query as unknown as InterviewFilterQuery);
    sendSuccess(res, 'Interviews retrieved successfully', result);
  }
}

export const interviewsController = new InterviewsController();

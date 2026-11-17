import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { recruitersService } from './recruiters.service';
import { RecruiterFilterQuery } from './recruiters.types';

export class RecruitersController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const recruiter = await recruitersService.createRecruiter(orgId, req.body, actorUserId);
    sendSuccess(res, 'Recruiter registered successfully', recruiter, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const recruiter = await recruitersService.getRecruiterById(orgId, req.params.id);
    sendSuccess(res, 'Recruiter retrieved successfully', recruiter);
  }

  public async recordMetrics(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const metrics = await recruitersService.recordMetrics(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Recruiter metrics recorded successfully', metrics);
  }

  // GET /api/v1/recruiters/leaderboard (Mandatory Enhancement 4)
  public async getLeaderboard(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const period = req.query.period as string | undefined;
    const leaderboard = await recruitersService.getLeaderboard(orgId, period);
    sendSuccess(res, 'Recruiter leaderboard retrieved successfully', leaderboard);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await recruitersService.listRecruiters(orgId, req.query as unknown as RecruiterFilterQuery);
    sendSuccess(res, 'Recruiters retrieved successfully', result);
  }
}

export const recruitersController = new RecruitersController();

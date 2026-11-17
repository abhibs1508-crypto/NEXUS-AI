import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { internalMobilityService } from './internal-mobility.service';

export class InternalMobilityController {
  public async createPosting(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const posting = await internalMobilityService.createInternalPosting(orgId, req.body, actorUserId);
    sendSuccess(res, 'Internal job posting configured successfully', posting, 201);
  }

  public async listPostings(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const postings = await internalMobilityService.listInternalPostings(orgId);
    sendSuccess(res, 'Internal job postings retrieved successfully', postings);
  }

  public async apply(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const employeeId = req.body.employeeId || req.user!.userId;
    const app = await internalMobilityService.applyInternal(
      orgId,
      employeeId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Internal application submitted successfully', app, 201);
  }

  public async managerApproval(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await internalMobilityService.recordManagerApproval(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Manager approval recorded for internal application', updated);
  }

  public async recordCareerMove(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const move = await internalMobilityService.recordCareerMove(orgId, req.body, actorUserId);
    sendSuccess(res, 'Career move recorded and employee profile updated', move, 201);
  }

  public async listCareerMoves(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const employeeId = req.query.employeeId as string | undefined;
    const moves = await internalMobilityService.listCareerMoves(orgId, employeeId);
    sendSuccess(res, 'Career moves retrieved successfully', moves);
  }
}

export const internalMobilityController = new InternalMobilityController();

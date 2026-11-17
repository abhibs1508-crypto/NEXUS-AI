import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { talentPoolsService } from './talent-pools.service';
import { TalentPoolFilterQuery } from './talent-pools.types';

export class TalentPoolsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const pool = await talentPoolsService.createTalentPool(orgId, req.body, actorUserId);
    sendSuccess(res, 'Talent pool created successfully', pool, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const pool = await talentPoolsService.getTalentPoolById(orgId, req.params.id);
    sendSuccess(res, 'Talent pool retrieved successfully', pool);
  }

  public async addCandidate(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const member = await talentPoolsService.addCandidate(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Candidate added to talent pool', member, 201);
  }

  public async removeCandidate(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await talentPoolsService.removeCandidate(
      orgId,
      req.params.id,
      req.params.candidateId,
      actorUserId
    );
    sendSuccess(res, 'Candidate removed from talent pool successfully', result);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await talentPoolsService.listTalentPools(orgId, req.query as unknown as TalentPoolFilterQuery);
    sendSuccess(res, 'Talent pools retrieved successfully', result);
  }
}

export const talentPoolsController = new TalentPoolsController();

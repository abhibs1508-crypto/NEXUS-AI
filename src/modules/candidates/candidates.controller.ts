import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { candidatesService } from './candidates.service';
import { CandidateFilterQuery } from './candidates.types';

export class CandidatesController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const candidate = await candidatesService.createCandidate(orgId, req.body, actorUserId);
    sendSuccess(res, 'Candidate created successfully', candidate, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const candidate = await candidatesService.getCandidateById(orgId, req.params.id);
    sendSuccess(res, 'Candidate retrieved successfully', candidate);
  }

  public async update(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await candidatesService.updateCandidate(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Candidate updated successfully', updated);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await candidatesService.listCandidates(orgId, req.query as unknown as CandidateFilterQuery);
    sendSuccess(res, 'Candidates retrieved successfully', result);
  }

  // GET /api/v1/candidates/:id/timeline (Mandatory Enhancement 2)
  public async getTimeline(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const timeline = await candidatesService.getTimeline(orgId, req.params.id);
    sendSuccess(res, 'Candidate timeline retrieved successfully', timeline);
  }

  // Communication Center endpoints (Mandatory Enhancement 3)
  public async sendMessage(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const senderId = req.user!.userId;
    const message = await candidatesService.sendMessage(
      orgId,
      req.params.id,
      senderId,
      req.body
    );
    sendSuccess(res, 'Candidate message sent successfully', message, 201);
  }

  public async getMessages(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const messages = await candidatesService.getMessages(orgId, req.params.id);
    sendSuccess(res, 'Candidate messages retrieved successfully', messages);
  }

  public async createTemplate(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const template = await candidatesService.createTemplate(orgId, req.body, actorUserId);
    sendSuccess(res, 'Communication template created successfully', template, 201);
  }

  public async listTemplates(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const templates = await candidatesService.listTemplates(orgId);
    sendSuccess(res, 'Communication templates retrieved successfully', templates);
  }
}

export const candidatesController = new CandidatesController();

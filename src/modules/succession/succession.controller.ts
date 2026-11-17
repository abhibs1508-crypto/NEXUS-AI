import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { successionService } from './succession.service';
import { SuccessionFilterQuery } from './succession.types';

export class SuccessionController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const plan = await successionService.createPlan(orgId, req.body, actorUserId);
    sendSuccess(res, 'Succession plan created successfully', plan, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const plan = await successionService.getPlanById(orgId, req.params.id);
    sendSuccess(res, 'Succession plan retrieved successfully', plan);
  }

  public async nominateSuccessor(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await successionService.nominateSuccessor(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Successor nominated with readiness assessment', result, 201);
  }

  public async getVacancyRisk(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const risk = await successionService.getVacancyRisk(orgId, req.params.id);
    sendSuccess(res, 'Vacancy risk retrieved successfully', risk);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await successionService.listPlans(orgId, req.query as unknown as SuccessionFilterQuery);
    sendSuccess(res, 'Succession plans retrieved successfully', result);
  }
}

export const successionController = new SuccessionController();

import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { applicationsService } from './applications.service';
import { ApplicationFilterQuery } from './applications.types';

export class ApplicationsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const app = await applicationsService.createApplication(orgId, req.body, actorUserId);
    sendSuccess(res, 'Application created successfully', app, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const app = await applicationsService.getApplicationById(orgId, req.params.id);
    sendSuccess(res, 'Application retrieved successfully', app);
  }

  public async advanceStage(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await applicationsService.advanceStage(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Application stage advanced successfully', updated);
  }

  public async reject(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await applicationsService.rejectApplication(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Application rejected successfully', updated);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await applicationsService.listApplications(orgId, req.query as unknown as ApplicationFilterQuery);
    sendSuccess(res, 'Applications retrieved successfully', result);
  }

  public async getPipelineBoard(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const requisitionId = req.query.requisitionId as string | undefined;
    const board = await applicationsService.getPipelineBoard(orgId, requisitionId);
    sendSuccess(res, 'Pipeline board retrieved successfully', board);
  }
}

export const applicationsController = new ApplicationsController();

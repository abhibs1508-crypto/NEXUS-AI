import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { learningPathsService } from './learning-paths.service';
import { LearningPathFilterQuery } from './learning-paths.types';

export class LearningPathsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const path = await learningPathsService.createPath(orgId, req.body, actorUserId);
    sendSuccess(res, 'Learning path created successfully', path, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const path = await learningPathsService.getPathById(orgId, req.params.id);
    sendSuccess(res, 'Learning path retrieved successfully', path);
  }

  public async update(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await learningPathsService.updatePath(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Learning path updated successfully', updated);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as LearningPathFilterQuery;
    const result = await learningPathsService.listPaths(orgId, filters);
    sendSuccess(res, 'Learning paths retrieved successfully', result);
  }

  public async addStep(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const step = await learningPathsService.addStep(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Step added to learning path successfully', step, 201);
  }

  public async enroll(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const targetEmployeeId = req.body.employeeId || (req.user as unknown as { employeeId?: string }).employeeId || req.user!.userId;
    const enrollment = await learningPathsService.enroll(orgId, req.params.id, targetEmployeeId, actorUserId);
    sendSuccess(res, 'Enrolled in learning path successfully', enrollment, 201);
  }
}

export const learningPathsController = new LearningPathsController();

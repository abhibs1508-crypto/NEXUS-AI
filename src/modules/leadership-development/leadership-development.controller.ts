import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { leadershipDevelopmentService } from './leadership-development.service';

export class LeadershipDevelopmentController {
  public async createProgram(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const program = await leadershipDevelopmentService.createProgram(orgId, req.body, actorUserId);
    sendSuccess(res, 'Leadership program created successfully', program, 201);
  }

  public async getPrograms(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const programs = await leadershipDevelopmentService.getPrograms(orgId);
    sendSuccess(res, 'Leadership programs retrieved successfully', programs);
  }

  public async enrollParticipant(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const participant = await leadershipDevelopmentService.enrollParticipant(
      orgId,
      req.params.id,
      req.body.employeeId,
      actorUserId
    );
    sendSuccess(res, 'Participant enrolled in leadership program successfully', participant, 201);
  }

  public async saveProfile(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const profile = await leadershipDevelopmentService.saveProfile(orgId, req.body, actorUserId);
    sendSuccess(res, 'Leadership profile saved successfully', profile);
  }

  public async getProfile(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const profile = await leadershipDevelopmentService.getProfile(orgId, req.params.employeeId);
    sendSuccess(res, 'Leadership profile retrieved successfully', profile);
  }

  public async evaluateReadiness(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await leadershipDevelopmentService.evaluateReadiness(
      orgId,
      req.params.employeeId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Leadership readiness evaluated successfully', result);
  }

  public async listProfiles(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const profiles = await leadershipDevelopmentService.listProfiles(orgId);
    sendSuccess(res, 'Leadership profiles list retrieved successfully', profiles);
  }
}

export const leadershipDevelopmentController = new LeadershipDevelopmentController();

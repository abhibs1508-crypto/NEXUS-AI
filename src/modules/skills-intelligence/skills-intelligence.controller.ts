import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { skillsIntelligenceService } from './skills-intelligence.service';

export class SkillsIntelligenceController {
  public async evaluateGap(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await skillsIntelligenceService.evaluateSkillGap(orgId, req.body, actorUserId);
    sendSuccess(res, 'Skill gap evaluated successfully', result, 201);
  }

  public async getGapProfile(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const profile = await skillsIntelligenceService.getSkillGapProfile(orgId, req.params.employeeId);
    sendSuccess(res, 'Skill gap profile retrieved successfully', profile);
  }

  public async getRecommendations(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const recommendations = await skillsIntelligenceService.getRecommendations(orgId, req.params.employeeId);
    sendSuccess(res, 'Learning recommendations retrieved successfully', recommendations);
  }

  public async evaluatePromotionReadiness(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await skillsIntelligenceService.evaluatePromotionReadiness(orgId, req.params.employeeId);
    sendSuccess(res, 'Promotion readiness evaluated successfully', result);
  }
}

export const skillsIntelligenceController = new SkillsIntelligenceController();

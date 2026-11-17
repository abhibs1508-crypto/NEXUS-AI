import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { onboardingService } from './onboarding.service';
import { OnboardingFilterQuery } from './onboarding.types';

export class OnboardingController {
  // POST /api/v1/onboarding/convert (Candidate-to-Employee Conversion)
  public async convertCandidate(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await onboardingService.convertCandidateToEmployee(
      orgId,
      req.body,
      actorUserId
    );
    sendSuccess(
      res,
      `Candidate converted to employee successfully. Employee Code: ${result.employeeCode}`,
      result,
      201
    );
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const workflow = await onboardingService.getWorkflowById(orgId, req.params.id);
    sendSuccess(res, 'Onboarding workflow retrieved successfully', workflow);
  }

  public async addTask(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const task = await onboardingService.addTask(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Onboarding task added to workflow', task, 201);
  }

  public async updateTask(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const workflowId = req.params.id;
    const taskId = req.params.taskId;
    const updated = await onboardingService.updateTask(
      orgId,
      workflowId,
      taskId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Onboarding task updated successfully', updated);
  }

  public async verifyTask(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const verifierEmployeeId = req.body.verifierEmployeeId || req.user!.userId;
    const workflowId = req.params.id;
    const taskId = req.params.taskId;
    const result = await onboardingService.verifyTask(
      orgId,
      workflowId,
      taskId,
      req.body,
      verifierEmployeeId,
      actorUserId
    );
    sendSuccess(res, 'Task verification status recorded successfully', result);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await onboardingService.listWorkflows(orgId, req.query as unknown as OnboardingFilterQuery);
    sendSuccess(res, 'Onboarding workflows retrieved successfully', result);
  }
}

export const onboardingController = new OnboardingController();

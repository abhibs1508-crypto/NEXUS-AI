import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { assessmentsService } from './assessments.service';

export class AssessmentsController {
  public async createTemplate(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const template = await assessmentsService.createTemplate(orgId, req.body, actorUserId);
    sendSuccess(res, 'Assessment template created successfully', template, 201);
  }

  public async getTemplateById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const template = await assessmentsService.getTemplateById(orgId, req.params.templateId);
    sendSuccess(res, 'Assessment template retrieved successfully', template);
  }

  public async listTemplates(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const templates = await assessmentsService.listTemplates(orgId);
    sendSuccess(res, 'Assessment templates retrieved successfully', templates);
  }

  public async addQuestion(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const question = await assessmentsService.addQuestion(
      orgId,
      req.params.templateId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Question added to assessment template', question, 201);
  }

  public async invite(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const assessment = await assessmentsService.inviteCandidate(orgId, req.body, actorUserId);
    sendSuccess(res, 'Candidate invited to assessment successfully', assessment, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const assessment = await assessmentsService.getAssessmentById(orgId, req.params.id);
    sendSuccess(res, 'Assessment retrieved successfully', assessment);
  }

  public async submit(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await assessmentsService.submitAttempt(orgId, req.params.id, req.body);
    sendSuccess(res, 'Assessment submitted and graded automatically', result);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const assessments = await assessmentsService.listAssessments(orgId, req.query);
    sendSuccess(res, 'Assessments retrieved successfully', assessments);
  }
}

export const assessmentsController = new AssessmentsController();

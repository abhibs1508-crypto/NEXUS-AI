import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { enrollmentsService } from './enrollments.service';
import { EnrollmentFilterQuery } from './enrollments.types';

export class EnrollmentsController {
  public async enroll(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const targetEmployeeId = req.body.employeeId || (req.user as unknown as { employeeId?: string }).employeeId || req.user!.userId;
    const enrollment = await enrollmentsService.enroll(orgId, req.body, actorUserId, targetEmployeeId);
    sendSuccess(res, 'Enrolled in course successfully', enrollment, 201);
  }

  public async getMyEnrollments(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const employeeId = (req.query.employeeId as string) || (req.user as unknown as { employeeId?: string }).employeeId || req.user!.userId;
    const result = await enrollmentsService.listEnrollments(orgId, { employeeId });
    sendSuccess(res, 'My enrollments retrieved successfully', result);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const enrollment = await enrollmentsService.getEnrollmentById(orgId, req.params.id);
    sendSuccess(res, 'Enrollment details retrieved successfully', enrollment);
  }

  public async updateProgress(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await enrollmentsService.updateProgress(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Content progress updated successfully', result);
  }

  public async submitAssessmentAttempt(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const attempt = await enrollmentsService.submitAssessmentAttempt(
      orgId,
      req.params.id,
      req.params.assessmentId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Assessment attempt recorded successfully', attempt, 201);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as EnrollmentFilterQuery;
    const result = await enrollmentsService.listEnrollments(orgId, filters);
    sendSuccess(res, 'Enrollments list retrieved successfully', result);
  }
}

export const enrollmentsController = new EnrollmentsController();

import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { jobPostingsService } from './job-postings.service';
import { JobPostingFilterQuery } from './job-postings.types';

export class JobPostingsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const posting = await jobPostingsService.createJobPosting(orgId, req.body, actorUserId);
    sendSuccess(res, 'Job posting created successfully', posting, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const posting = await jobPostingsService.getJobPostingById(orgId, req.params.id);
    sendSuccess(res, 'Job posting retrieved successfully', posting);
  }

  public async update(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await jobPostingsService.updateJobPosting(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Job posting updated successfully', updated);
  }

  public async publish(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const { publish } = req.body;
    const updated = await jobPostingsService.publishJobPosting(
      orgId,
      req.params.id,
      publish,
      actorUserId
    );
    sendSuccess(
      res,
      publish ? 'Job posting published successfully' : 'Job posting paused',
      updated
    );
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await jobPostingsService.listJobPostings(orgId, req.query as unknown as JobPostingFilterQuery);
    sendSuccess(res, 'Job postings retrieved successfully', result);
  }
}

export const jobPostingsController = new JobPostingsController();

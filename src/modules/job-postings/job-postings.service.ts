import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { requisitionsService } from '../requisitions/requisitions.service';
import { JobPostingsRepository, jobPostingsRepository } from './job-postings.repository';
import {
  CreateJobPostingInput,
  JobPostingFilterQuery,
  UpdateJobPostingInput,
} from './job-postings.types';

export class JobPostingsService {
  constructor(private readonly repository: JobPostingsRepository = jobPostingsRepository) {}

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  public async createJobPosting(
    organizationId: string,
    input: CreateJobPostingInput,
    actorUserId?: string
  ) {
    const requisition = await requisitionsService.getRequisitionById(
      organizationId,
      input.requisitionId
    );
    if (requisition.status !== 'APPROVED' && requisition.status !== 'OPEN') {
      throw AppError.badRequest(
        ErrorCode.INVALID_REQUISITION_STATUS,
        `Cannot create job posting for requisition with status '${requisition.status}'. Requisition must be APPROVED or OPEN.`
      );
    }

    const postingCode = await this.repository.generatePostingCode(organizationId);
    const slug = `${this.slugify(input.title)}-${postingCode.toLowerCase()}`;

    const posting = await this.repository.create(organizationId, postingCode, slug, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'job_posting.created',
      resource: 'job_postings',
      resourceId: posting.id,
      newValue: { postingCode, title: posting.title, requisitionId: posting.requisitionId },
    });

    return posting;
  }

  public async getJobPostingById(organizationId: string, id: string) {
    const posting = await this.repository.findById(organizationId, id);
    if (!posting) {
      throw AppError.notFound(
        ErrorCode.JOB_POSTING_NOT_FOUND,
        `Job posting with id '${id}' not found.`
      );
    }
    await this.repository.incrementViews(id);
    return posting;
  }

  public async updateJobPosting(
    organizationId: string,
    id: string,
    input: UpdateJobPostingInput,
    actorUserId?: string
  ) {
    await this.getJobPostingById(organizationId, id);

    const updated = await this.repository.update(organizationId, id, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'job_posting.updated',
      resource: 'job_postings',
      resourceId: id,
      newValue: input,
    });

    return updated;
  }

  public async publishJobPosting(
    organizationId: string,
    id: string,
    publish: boolean,
    actorUserId?: string
  ) {
    await this.getJobPostingById(organizationId, id);

    const updated = await this.repository.publish(organizationId, id, publish);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: publish ? 'job_posting.published' : 'job_posting.paused',
      resource: 'job_postings',
      resourceId: id,
      newValue: { publish },
    });

    return updated;
  }

  public async listJobPostings(organizationId: string, query: JobPostingFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const jobPostingsService = new JobPostingsService();

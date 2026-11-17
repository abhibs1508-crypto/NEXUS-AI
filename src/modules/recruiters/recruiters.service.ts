import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { RecruitersRepository, recruitersRepository } from './recruiters.repository';
import { CreateRecruiterInput, RecordRecruiterMetricsInput, RecruiterFilterQuery } from './recruiters.types';

export class RecruitersService {
  constructor(private readonly repository: RecruitersRepository = recruitersRepository) {}

  public async createRecruiter(
    organizationId: string,
    input: CreateRecruiterInput,
    actorUserId?: string
  ) {
    const existing = await this.repository.findByEmployeeId(organizationId, input.employeeId);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.VALIDATION_ERROR,
        'Employee is already registered as a recruiter.'
      );
    }

    const recruiter = await this.repository.create(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'recruiter.created',
      resource: 'recruiters',
      resourceId: recruiter.id,
      newValue: { employeeId: input.employeeId, title: recruiter.title },
    });

    return recruiter;
  }

  public async getRecruiterById(organizationId: string, id: string) {
    const recruiter = await this.repository.findById(organizationId, id);
    if (!recruiter) {
      throw AppError.notFound(ErrorCode.RECRUITER_NOT_FOUND, `Recruiter with id '${id}' not found.`);
    }
    return recruiter;
  }

  public async recordMetrics(
    organizationId: string,
    id: string,
    input: RecordRecruiterMetricsInput,
    actorUserId?: string
  ) {
    await this.getRecruiterById(organizationId, id);

    const metrics = await this.repository.recordMetrics(id, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'recruiter_metrics.recorded',
      resource: 'recruiter_metrics',
      resourceId: metrics.id,
      newValue: { period: input.period, hiresCompleted: input.hiresCompleted },
    });

    return metrics;
  }

  public async getLeaderboard(organizationId: string, period?: string) {
    return this.repository.getLeaderboard(organizationId, period);
  }

  public async listRecruiters(organizationId: string, query: RecruiterFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const recruitersService = new RecruitersService();

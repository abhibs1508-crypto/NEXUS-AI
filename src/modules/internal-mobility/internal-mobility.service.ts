import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { employeesRepository } from '../employees/employees.repository';
import { InternalMobilityRepository, internalMobilityRepository } from './internal-mobility.repository';
import {
  CreateInternalPostingInput,
  ManagerApprovalInput,
  RecordCareerMoveInput,
  SubmitInternalApplicationInput,
} from './internal-mobility.types';

export class InternalMobilityService {
  constructor(private readonly repository: InternalMobilityRepository = internalMobilityRepository) {}

  public async createInternalPosting(
    organizationId: string,
    input: CreateInternalPostingInput,
    actorUserId?: string
  ) {
    const posting = await this.repository.createInternalPosting(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'internal_posting.created',
      resource: 'internal_job_postings',
      resourceId: posting.id,
      newValue: { jobPostingId: input.jobPostingId },
    });

    return posting;
  }

  public async listInternalPostings(organizationId: string) {
    return this.repository.listInternalPostings(organizationId);
  }

  public async applyInternal(
    organizationId: string,
    employeeId: string,
    input: SubmitInternalApplicationInput,
    actorUserId?: string
  ) {
    const posting = await this.repository.findInternalPostingById(
      organizationId,
      input.internalPostingId
    );
    if (!posting) {
      throw AppError.notFound(
        ErrorCode.JOB_POSTING_NOT_FOUND,
        `Internal posting with id '${input.internalPostingId}' not found.`
      );
    }

    const employee = await employeesRepository.findByIdAndOrganization(employeeId, organizationId);
    if (!employee) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, `Employee with id '${employeeId}' not found.`);
    }

    // Verify minimum tenure requirement
    const joiningDate = new Date(employee.joiningDate);
    const monthsTenure = Math.floor(
      (Date.now() - joiningDate.getTime()) / (1000 * 3600 * 24 * 30.4375)
    );

    if (monthsTenure < posting.minTenureMonths) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        `Employee tenure (${monthsTenure} months) does not meet minimum tenure requirement (${posting.minTenureMonths} months) for internal mobility.`
      );
    }

    const application = await this.repository.createInternalApplication(
      organizationId,
      employeeId,
      input
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'internal_application.submitted',
      resource: 'internal_applications',
      resourceId: application.id,
      newValue: { internalPostingId: input.internalPostingId, employeeId },
    });

    return application;
  }

  public async recordManagerApproval(
    organizationId: string,
    id: string,
    input: ManagerApprovalInput,
    actorUserId?: string
  ) {
    const app = await this.repository.findInternalApplicationById(organizationId, id);
    if (!app) {
      throw AppError.notFound(
        ErrorCode.INTERNAL_APPLICATION_NOT_FOUND,
        `Internal application with id '${id}' not found.`
      );
    }

    const updated = await this.repository.recordManagerApproval(id, input.approved, input.notes);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: input.approved ? 'internal_application.manager_approved' : 'internal_application.manager_rejected',
      resource: 'internal_applications',
      resourceId: id,
      newValue: { approved: input.approved, notes: input.notes },
    });

    return updated;
  }

  public async recordCareerMove(
    organizationId: string,
    input: RecordCareerMoveInput,
    actorUserId?: string
  ) {
    const move = await this.repository.recordCareerMove(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'career_move.recorded',
      resource: 'career_moves',
      resourceId: move.id,
      newValue: { employeeId: input.employeeId, moveType: input.moveType, toDepartmentId: input.toDepartmentId },
    });

    return move;
  }

  public async listCareerMoves(organizationId: string, employeeId?: string) {
    return this.repository.listCareerMoves(organizationId, employeeId);
  }
}

export const internalMobilityService = new InternalMobilityService();

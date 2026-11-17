import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { employeesRepository } from '../employees/employees.repository';
import { projectsRepository } from '../projects/projects.repository';
import { TimesheetsRepository, timesheetsRepository } from './timesheets.repository';
import {
  ApproveTimesheetInput,
  CreateTimesheetInput,
  ListTimesheetsQuery,
} from './timesheets.types';

export class TimesheetsService {
  constructor(private readonly repository: TimesheetsRepository = timesheetsRepository) {}

  public async createTimesheet(
    organizationId: string,
    currentUserId: string,
    input: CreateTimesheetInput
  ) {
    let targetEmployeeId = input.employeeId;
    if (!targetEmployeeId) {
      const currentEmployee = await employeesRepository.findByUserId(currentUserId);
      if (!currentEmployee) {
        throw AppError.badRequest(
          ErrorCode.EMPLOYEE_NOT_FOUND,
          'Employee profile required to create timesheet'
        );
      }
      targetEmployeeId = currentEmployee.id;
    }

    const weekStartDate = new Date(input.weekStartDate);
    const existing = await this.repository.findByEmployeeAndWeek(
      organizationId,
      targetEmployeeId,
      weekStartDate
    );

    if (existing) {
      throw AppError.conflict(
        ErrorCode.CONFLICT,
        `Timesheet already exists for employee and week starting ${input.weekStartDate}`
      );
    }

    // Validate that projects exist in the organization
    if (input.entries && input.entries.length > 0) {
      for (const entry of input.entries) {
        const project = await projectsRepository.findById(organizationId, entry.projectId);
        if (!project) {
          throw AppError.notFound(
            ErrorCode.PROJECT_NOT_FOUND,
            `Project with id '${entry.projectId}' not found in organization`
          );
        }
      }
    }

    const timesheet = await this.repository.create(
      organizationId,
      targetEmployeeId,
      input
    );

    return timesheet;
  }

  public async getTimesheetById(organizationId: string, id: string) {
    const timesheet = await this.repository.findById(organizationId, id);
    if (!timesheet) {
      throw AppError.notFound(ErrorCode.TIMESHEET_NOT_FOUND, `Timesheet with id '${id}' not found`);
    }

    const totalHoursWorked = timesheet.entries.reduce((acc, curr) => acc + curr.hoursWorked, 0);
    const totalBillableHours = timesheet.entries.reduce((acc, curr) => acc + curr.billableHours, 0);

    return {
      ...timesheet,
      totalHoursWorked,
      totalBillableHours,
    };
  }

  public async listTimesheets(organizationId: string, query: ListTimesheetsQuery) {
    return this.repository.list(organizationId, query);
  }

  public async submitTimesheet(organizationId: string, id: string) {
    const timesheet = await this.repository.findById(organizationId, id);
    if (!timesheet) {
      throw AppError.notFound(ErrorCode.TIMESHEET_NOT_FOUND, `Timesheet with id '${id}' not found`);
    }

    if (timesheet.status === 'SUBMITTED') {
      throw AppError.badRequest(
        ErrorCode.TIMESHEET_ALREADY_SUBMITTED,
        'Timesheet has already been submitted'
      );
    }

    if (timesheet.status === 'APPROVED') {
      throw AppError.badRequest(
        ErrorCode.TIMESHEET_ALREADY_APPROVED,
        'Cannot re-submit an already approved timesheet'
      );
    }

    if (timesheet.entries.length === 0) {
      throw AppError.badRequest(
        ErrorCode.BAD_REQUEST,
        'Cannot submit an empty timesheet. Please log entries before submission.'
      );
    }

    const updated = await this.repository.updateStatus(id, 'SUBMITTED', {
      submittedAt: new Date(),
    });

    await auditService.record({
      organizationId,
      action: 'TIMESHEET_SUBMITTED',
      resource: 'timesheets',
      resourceId: id,
      newValue: { status: 'SUBMITTED', submittedAt: updated.submittedAt },
    });

    return updated;
  }

  public async approveTimesheet(
    organizationId: string,
    id: string,
    approverUserId: string,
    input: ApproveTimesheetInput
  ) {
    const timesheet = await this.repository.findById(organizationId, id);
    if (!timesheet) {
      throw AppError.notFound(ErrorCode.TIMESHEET_NOT_FOUND, `Timesheet with id '${id}' not found`);
    }

    if (timesheet.status === 'APPROVED') {
      throw AppError.badRequest(
        ErrorCode.TIMESHEET_ALREADY_APPROVED,
        'Timesheet has already been approved'
      );
    }

    if (timesheet.status === 'DRAFT') {
      throw AppError.badRequest(
        ErrorCode.INVALID_TIMESHEET_STATUS,
        'Timesheet must be submitted before it can be approved or rejected'
      );
    }

    // Resolve approver employee id
    const approverEmployee = await employeesRepository.findByUserId(approverUserId);
    const approvedBy = approverEmployee ? approverEmployee.id : undefined;

    const nextStatus = input.approved ? 'APPROVED' : 'REJECTED';

    const updated = await this.repository.updateStatus(id, nextStatus, {
      approvedAt: input.approved ? new Date() : undefined,
      approvedBy,
    });

    await auditService.record({
      organizationId,
      action: 'TIMESHEET_APPROVED',
      resource: 'timesheets',
      resourceId: id,
      newValue: {
        status: nextStatus,
        approvedBy,
        approvedAt: updated.approvedAt,
        rejectionReason: input.rejectionReason,
      },
    });

    return updated;
  }
}

export const timesheetsService = new TimesheetsService();

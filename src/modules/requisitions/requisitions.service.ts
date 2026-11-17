import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { RequisitionsRepository, requisitionsRepository } from './requisitions.repository';
import {
  CreateRequisitionInput,
  RequisitionFilterQuery,
  UpdateRequisitionInput,
} from './requisitions.types';

export class RequisitionsService {
  constructor(private readonly repository: RequisitionsRepository = requisitionsRepository) {}

  public async createRequisition(
    organizationId: string,
    input: CreateRequisitionInput,
    actorUserId?: string
  ) {
    if (input.minSalary && input.maxSalary && input.minSalary > input.maxSalary) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        'minSalary cannot be greater than maxSalary'
      );
    }

    const requisitionNumber = await this.repository.generateRequisitionNumber(organizationId);
    const requisition = await this.repository.create(organizationId, requisitionNumber, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'requisition.created',
      resource: 'job_requisitions',
      resourceId: requisition.id,
      newValue: { requisitionNumber, title: requisition.title, departmentId: requisition.departmentId },
    });

    return requisition;
  }

  public async getRequisitionById(organizationId: string, id: string) {
    const requisition = await this.repository.findById(organizationId, id);
    if (!requisition) {
      throw AppError.notFound(
        ErrorCode.REQUISITION_NOT_FOUND,
        `Requisition with id '${id}' not found.`
      );
    }
    return requisition;
  }

  public async updateRequisition(
    organizationId: string,
    id: string,
    input: UpdateRequisitionInput,
    actorUserId?: string
  ) {
    await this.getRequisitionById(organizationId, id);

    if (input.minSalary && input.maxSalary && input.minSalary > input.maxSalary) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        'minSalary cannot be greater than maxSalary'
      );
    }

    const updated = await this.repository.update(organizationId, id, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'requisition.updated',
      resource: 'job_requisitions',
      resourceId: id,
      newValue: input,
    });

    return updated;
  }

  public async approveRequisition(
    organizationId: string,
    id: string,
    approved: boolean,
    approverEmployeeId: string,
    rejectionReason?: string,
    actorUserId?: string
  ) {
    const req = await this.getRequisitionById(organizationId, id);
    if (req.status === 'APPROVED') {
      throw AppError.conflict(
        ErrorCode.INVALID_REQUISITION_STATUS,
        'Requisition is already approved.'
      );
    }

    const updated = await this.repository.approve(
      organizationId,
      id,
      approved,
      approverEmployeeId,
      rejectionReason
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: approved ? 'requisition.approved' : 'requisition.rejected',
      resource: 'job_requisitions',
      resourceId: id,
      newValue: { approved, rejectionReason },
    });

    return updated;
  }

  public async listRequisitions(organizationId: string, query: RequisitionFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const requisitionsService = new RequisitionsService();

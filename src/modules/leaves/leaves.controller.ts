import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { leavesService, LeavesService } from './leaves.service';
import {
  AllocateLeaveBalanceDto,
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  ListLeaveRequestsQueryDto,
  ReviewLeaveRequestDto,
  UpdateLeaveTypeDto,
} from './leaves.types';

export class LeavesController {
  constructor(private readonly service: LeavesService = leavesService) {}

  private getAuthContext(req: Request): {
    organizationId: string;
    userId: string;
    roles: string[];
  } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
      roles: req.user.roles,
    };
  }

  // Leave Types
  public listLeaveTypes = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const result = await this.service.listLeaveTypes(organizationId);
    sendSuccess(res, 'Leave types retrieved successfully', result);
  };

  public createLeaveType = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateLeaveTypeDto;
    const created = await this.service.createLeaveType(
      organizationId,
      dto,
      userId
    );
    sendSuccess(res, 'Leave type created successfully', created, 201);
  };

  public updateLeaveType = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdateLeaveTypeDto;
    const updated = await this.service.updateLeaveType(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Leave type updated successfully', updated);
  };

  public deleteLeaveType = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const result = await this.service.deleteLeaveType(
      organizationId,
      req.params.id,
      userId
    );
    sendSuccess(res, 'Leave type deleted successfully', result);
  };

  // Leave Balances
  public allocateLeaveBalance = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as AllocateLeaveBalanceDto;
    const balance = await this.service.allocateLeaveBalance(
      organizationId,
      dto,
      userId
    );
    sendSuccess(res, 'Leave balance allocated successfully', balance, 201);
  };

  public getMyLeaveBalanceSummary = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const year = req.query.year ? Number(req.query.year) : undefined;
    const summary = await this.service.getMyLeaveBalanceSummary(
      organizationId,
      userId,
      year
    );
    sendSuccess(res, 'Personal leave balance summary retrieved', summary);
  };

  public getLeaveBalanceSummary = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const year = req.query.year ? Number(req.query.year) : undefined;
    const summary = await this.service.getLeaveBalanceSummary(
      organizationId,
      req.params.employeeId,
      year
    );
    sendSuccess(res, 'Employee leave balance summary retrieved', summary);
  };

  // Leave Requests & Approvals
  public requestLeave = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateLeaveRequestDto;
    const created = await this.service.requestLeave(
      organizationId,
      userId,
      dto,
      req.ip ?? null
    );
    sendSuccess(res, 'Leave request submitted successfully', created, 201);
  };

  public listLeaveRequests = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListLeaveRequestsQueryDto;
    const result = await this.service.listLeaveRequests(organizationId, query);
    sendSuccess(res, 'Leave requests retrieved successfully', result);
  };

  public getLeaveRequestById = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const result = await this.service.getLeaveRequestById(
      organizationId,
      req.params.id
    );
    sendSuccess(res, 'Leave request retrieved successfully', result);
  };

  public approveLeave = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId, roles } = this.getAuthContext(req);
    const dto = req.body as ReviewLeaveRequestDto;
    const result = await this.service.approveLeave(
      organizationId,
      req.params.id,
      userId,
      roles,
      dto,
      req.ip ?? null
    );
    sendSuccess(res, 'Leave request approved successfully', result);
  };

  public rejectLeave = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId, roles } = this.getAuthContext(req);
    const dto = req.body as ReviewLeaveRequestDto;
    const result = await this.service.rejectLeave(
      organizationId,
      req.params.id,
      userId,
      roles,
      dto,
      req.ip ?? null
    );
    sendSuccess(res, 'Leave request rejected successfully', result);
  };

  public cancelLeave = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as ReviewLeaveRequestDto;
    const result = await this.service.cancelLeave(
      organizationId,
      req.params.id,
      userId,
      dto,
      req.ip ?? null
    );
    sendSuccess(res, 'Leave request cancelled successfully', result);
  };

  public getEmployeeLeaveHistory = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListLeaveRequestsQueryDto;
    const result = await this.service.getEmployeeLeaveHistory(
      organizationId,
      req.params.employeeId,
      query
    );
    sendSuccess(res, 'Employee leave history retrieved successfully', result);
  };

  public getLeaveCalendar = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const startDate =
      typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
    const endDate =
      typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
    const calendar = await this.service.getLeaveCalendar(
      organizationId,
      startDate,
      endDate
    );
    sendSuccess(res, 'Leave calendar retrieved successfully', calendar);
  };
}

export const leavesController = new LeavesController();

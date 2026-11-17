import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { attendanceService, AttendanceService } from './attendance.service';
import {
  CheckInDto,
  CheckOutDto,
  ListAttendanceQueryDto,
  RegularizeAttendanceDto,
} from './attendance.types';

export class AttendanceController {
  constructor(
    private readonly service: AttendanceService = attendanceService
  ) {}

  private getAuthContext(req: Request): { organizationId: string; userId: string } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
    };
  }

  public checkIn = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CheckInDto;
    const result = await this.service.checkIn(
      organizationId,
      userId,
      dto,
      req.ip ?? null
    );
    sendSuccess(res, 'Checked in successfully', result, 201);
  };

  public checkOut = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CheckOutDto;
    const result = await this.service.checkOut(organizationId, userId, dto);
    sendSuccess(res, 'Checked out successfully', result);
  };

  public getMyAttendance = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const query = req.query as unknown as ListAttendanceQueryDto;
    const result = await this.service.getMyAttendance(
      organizationId,
      userId,
      query
    );
    sendSuccess(res, 'Personal attendance logs retrieved successfully', result);
  };

  public listAttendance = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListAttendanceQueryDto;
    const result = await this.service.listAttendance(organizationId, query);
    sendSuccess(res, 'Attendance logs retrieved successfully', result);
  };

  public regularizeAttendance = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as RegularizeAttendanceDto;
    const result = await this.service.regularizeAttendance(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Attendance regularized successfully', result);
  };

  public getEmployeeAttendanceTimeline = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const startDate =
      typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
    const endDate =
      typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
    const timeline = await this.service.getEmployeeAttendanceTimeline(
      organizationId,
      req.params.employeeId,
      startDate,
      endDate
    );
    sendSuccess(
      res,
      'Employee attendance timeline retrieved successfully',
      timeline
    );
  };
}

export const attendanceController = new AttendanceController();

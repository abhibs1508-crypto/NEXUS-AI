import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { shiftsService, ShiftsService } from './shifts.service';
import {
  CreateShiftDto,
  ListShiftsQueryDto,
  UpdateShiftDto,
} from './shifts.types';

export class ShiftsController {
  constructor(private readonly service: ShiftsService = shiftsService) {}

  private getAuthContext(req: Request): { organizationId: string; userId: string } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
    };
  }

  public listShifts = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListShiftsQueryDto;
    const result = await this.service.listShifts(organizationId, query);
    sendSuccess(res, 'Shifts retrieved successfully', result);
  };

  public getShiftById = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const shift = await this.service.getShiftById(organizationId, req.params.id);
    sendSuccess(res, 'Shift retrieved successfully', shift);
  };

  public createShift = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateShiftDto;
    const created = await this.service.createShift(organizationId, dto, userId);
    sendSuccess(res, 'Shift created successfully', created, 201);
  };

  public updateShift = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdateShiftDto;
    const updated = await this.service.updateShift(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Shift updated successfully', updated);
  };

  public deleteShift = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const result = await this.service.deleteShift(
      organizationId,
      req.params.id,
      userId
    );
    sendSuccess(res, 'Shift deleted successfully', result);
  };

  public getShiftUtilizationReport = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const report = await this.service.getShiftUtilizationReport(organizationId);
    sendSuccess(res, 'Shift utilization report retrieved successfully', report);
  };
}

export const shiftsController = new ShiftsController();

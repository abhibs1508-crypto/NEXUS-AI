import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import {
  payrollCyclesService,
  PayrollCyclesService,
} from './payroll-cycles.service';
import {
  CreatePayrollCycleDto,
  ListPayrollCyclesQueryDto,
  UpdatePayrollCycleDto,
} from './payroll-cycles.types';

export class PayrollCyclesController {
  constructor(
    private readonly service: PayrollCyclesService = payrollCyclesService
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

  public listCycles = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListPayrollCyclesQueryDto;
    const result = await this.service.listCycles(organizationId, query);
    sendSuccess(res, 'Payroll cycles retrieved successfully', result);
  };

  public getCycleById = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const cycle = await this.service.getCycleById(organizationId, req.params.id);
    sendSuccess(res, 'Payroll cycle retrieved successfully', cycle);
  };

  public createCycle = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreatePayrollCycleDto;
    const created = await this.service.createCycle(organizationId, dto, userId);
    sendSuccess(res, 'Payroll cycle created successfully', created, 201);
  };

  public updateCycle = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdatePayrollCycleDto;
    const updated = await this.service.updateCycle(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Payroll cycle updated successfully', updated);
  };
}

export const payrollCyclesController = new PayrollCyclesController();

import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { payrollService, PayrollService } from './payroll.service';
import { ListPayrollRunsQueryDto } from './payroll.types';

export class PayrollController {
  constructor(private readonly service: PayrollService = payrollService) {}

  private getAuthContext(req: Request): { organizationId: string; userId: string } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
    };
  }

  public previewPayroll = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const { payrollCycleId } = req.body as { payrollCycleId: string };
    const preview = await this.service.previewPayroll(
      organizationId,
      payrollCycleId
    );
    sendSuccess(res, 'Payroll preview calculated successfully (dry-run)', preview);
  };

  public processPayroll = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const { payrollCycleId } = req.body as { payrollCycleId: string };
    const processed = await this.service.processPayroll(
      organizationId,
      payrollCycleId,
      userId
    );
    sendSuccess(res, 'Payroll processed and committed successfully', processed, 201);
  };

  public lockPayroll = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const { payrollCycleId } = req.body as { payrollCycleId: string };
    const locked = await this.service.lockPayroll(
      organizationId,
      payrollCycleId,
      userId
    );
    sendSuccess(res, 'Payroll cycle locked successfully', locked);
  };

  public listRuns = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListPayrollRunsQueryDto;
    const runs = await this.service.listRuns(organizationId, query);
    sendSuccess(res, 'Payroll runs retrieved successfully', runs);
  };

  public getRunById = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const run = await this.service.getRunById(organizationId, req.params.id);
    sendSuccess(res, 'Payroll run retrieved successfully', run);
  };
}

export const payrollController = new PayrollController();

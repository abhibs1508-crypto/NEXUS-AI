import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { payslipsService, PayslipsService } from './payslips.service';
import { ListPayslipsQueryDto } from './payslips.types';

export class PayslipsController {
  constructor(private readonly service: PayslipsService = payslipsService) {}

  private getAuthContext(req: Request): {
    organizationId: string;
    userId: string;
    permissions: string[];
  } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
      permissions: req.user.permissions || [],
    };
  }

  public getMyPayslips = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const query = req.query as unknown as ListPayslipsQueryDto;
    const result = await this.service.getMyPayslips(
      organizationId,
      userId,
      query
    );
    sendSuccess(res, 'My payslips retrieved successfully', result);
  };

  public getPayslipById = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId, permissions } = this.getAuthContext(req);
    const payslip = await this.service.getPayslipById(
      organizationId,
      req.params.id,
      userId,
      permissions
    );
    sendSuccess(res, 'Payslip retrieved successfully', payslip);
  };

  public downloadPayslip = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId, permissions } = this.getAuthContext(req);
    const downloadData = await this.service.downloadPayslip(
      organizationId,
      req.params.id,
      userId,
      permissions
    );
    sendSuccess(res, 'Payslip download package generated successfully', downloadData);
  };
}

export const payslipsController = new PayslipsController();

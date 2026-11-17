import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { loansService, LoansService } from './loans.service';
import {
  CreateEmployeeLoanDto,
  ListEmployeeLoansQueryDto,
  UpdateEmployeeLoanDto,
} from './loans.types';

export class LoansController {
  constructor(private readonly service: LoansService = loansService) {}

  private getAuthContext(req: Request): { organizationId: string; userId: string } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
    };
  }

  public createLoan = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateEmployeeLoanDto;
    const created = await this.service.createLoan(organizationId, dto, userId);
    sendSuccess(res, 'Employee loan created successfully', created, 201);
  };

  public listLoans = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListEmployeeLoansQueryDto;
    const result = await this.service.listLoans(organizationId, query);
    sendSuccess(res, 'Employee loans retrieved successfully', result);
  };

  public updateLoan = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdateEmployeeLoanDto;
    const updated = await this.service.updateLoan(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Employee loan updated successfully', updated);
  };
}

export const loansController = new LoansController();

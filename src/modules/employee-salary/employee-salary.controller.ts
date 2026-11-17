import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import {
  employeeSalaryService,
  EmployeeSalaryService,
} from './employee-salary.service';
import {
  AssignEmployeeSalaryDto,
  ReviseEmployeeSalaryDto,
} from './employee-salary.types';

export class EmployeeSalaryController {
  constructor(
    private readonly service: EmployeeSalaryService = employeeSalaryService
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

  public getEmployeeSalary = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const salary = await this.service.getEmployeeSalary(
      organizationId,
      req.params.employeeId
    );
    sendSuccess(res, 'Employee salary details retrieved successfully', salary);
  };

  public assignSalary = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as AssignEmployeeSalaryDto;
    const assigned = await this.service.assignSalary(
      organizationId,
      dto,
      userId
    );
    sendSuccess(res, 'Employee salary assigned successfully', assigned, 201);
  };

  public reviseSalary = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as ReviseEmployeeSalaryDto;
    const revised = await this.service.reviseSalary(
      organizationId,
      req.params.employeeId,
      dto,
      userId
    );
    sendSuccess(res, 'Employee salary revised successfully', revised);
  };
}

export const employeeSalaryController = new EmployeeSalaryController();

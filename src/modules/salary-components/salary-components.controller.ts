import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import {
  salaryComponentsService,
  SalaryComponentsService,
} from './salary-components.service';
import {
  CreateSalaryComponentDto,
  ListSalaryComponentsQueryDto,
  UpdateSalaryComponentDto,
} from './salary-components.types';

export class SalaryComponentsController {
  constructor(
    private readonly service: SalaryComponentsService = salaryComponentsService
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

  public listComponents = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListSalaryComponentsQueryDto;
    const result = await this.service.listComponents(organizationId, query);
    sendSuccess(res, 'Salary components retrieved successfully', result);
  };

  public createComponent = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateSalaryComponentDto;
    const created = await this.service.createComponent(organizationId, dto, userId);
    sendSuccess(res, 'Salary component created successfully', created, 201);
  };

  public updateComponent = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdateSalaryComponentDto;
    const updated = await this.service.updateComponent(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Salary component updated successfully', updated);
  };

  public deleteComponent = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const result = await this.service.deleteComponent(
      organizationId,
      req.params.id,
      userId
    );
    sendSuccess(res, 'Salary component deleted successfully', result);
  };
}

export const salaryComponentsController = new SalaryComponentsController();

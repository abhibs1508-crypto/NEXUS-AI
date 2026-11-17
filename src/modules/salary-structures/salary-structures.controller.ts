import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import {
  salaryStructuresService,
  SalaryStructuresService,
} from './salary-structures.service';
import {
  CreateSalaryStructureDto,
  ListSalaryStructuresQueryDto,
  UpdateSalaryStructureDto,
} from './salary-structures.types';

export class SalaryStructuresController {
  constructor(
    private readonly service: SalaryStructuresService = salaryStructuresService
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

  public listStructures = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListSalaryStructuresQueryDto;
    const result = await this.service.listStructures(organizationId, query);
    sendSuccess(res, 'Salary structures retrieved successfully', result);
  };

  public getStructureById = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const structure = await this.service.getStructureById(
      organizationId,
      req.params.id
    );
    sendSuccess(res, 'Salary structure retrieved successfully', structure);
  };

  public createStructure = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateSalaryStructureDto;
    const created = await this.service.createStructure(
      organizationId,
      dto,
      userId
    );
    sendSuccess(res, 'Salary structure created successfully', created, 201);
  };

  public updateStructure = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdateSalaryStructureDto;
    const updated = await this.service.updateStructure(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Salary structure updated successfully', updated);
  };

  public deleteStructure = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const result = await this.service.deleteStructure(
      organizationId,
      req.params.id,
      userId
    );
    sendSuccess(res, 'Salary structure deleted successfully', result);
  };
}

export const salaryStructuresController = new SalaryStructuresController();

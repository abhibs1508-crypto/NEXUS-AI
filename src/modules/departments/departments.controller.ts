import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { departmentsService, DepartmentsService } from './departments.service';
import {
  CreateDepartmentDto,
  ListDepartmentsQueryDto,
  UpdateDepartmentDto,
} from './departments.types';

export class DepartmentsController {
  constructor(private readonly service: DepartmentsService = departmentsService) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public listDepartments = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const query = req.query as unknown as ListDepartmentsQueryDto;
    const result = await this.service.listDepartments(organizationId, query);
    sendSuccess(res, 'Departments retrieved successfully', result, 200);
  };

  public getDepartmentById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.getDepartmentById(organizationId, id);
    sendSuccess(res, 'Department retrieved successfully', result, 200);
  };

  public createDepartment = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as CreateDepartmentDto;
    const result = await this.service.createDepartment(organizationId, dto);
    sendSuccess(res, 'Department created successfully', result, 201);
  };

  public updateDepartment = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as UpdateDepartmentDto;
    const result = await this.service.updateDepartment(organizationId, id, dto);
    sendSuccess(res, 'Department updated successfully', result, 200);
  };

  public deleteDepartment = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.deleteDepartment(organizationId, id);
    sendSuccess(res, 'Department deleted successfully', result, 200);
  };
}

export const departmentsController = new DepartmentsController();

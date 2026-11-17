import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { employeesService, EmployeesService } from './employees.service';
import {
  CreateEmployeeAssetDto,
  CreateEmployeeDocumentDto,
  CreateEmployeeDto,
  CreateEmployeeSkillDto,
  ListEmployeesQueryDto,
  UpdateEmployeeAssetDto,
  UpdateEmployeeDto,
  UpdateEmployeeSkillDto,
} from './employees.types';

export class EmployeesController {
  constructor(private readonly service: EmployeesService = employeesService) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public listEmployees = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const query = req.query as unknown as ListEmployeesQueryDto;
    const result = await this.service.listEmployees(organizationId, query);
    sendSuccess(res, 'Employees retrieved successfully', result, 200);
  };

  public getEmployeeById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.getEmployeeById(organizationId, id);
    sendSuccess(res, 'Employee retrieved successfully', result, 200);
  };

  public createEmployee = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as CreateEmployeeDto;
    const result = await this.service.createEmployee(organizationId, dto);
    sendSuccess(res, 'Employee created successfully', result, 201);
  };

  public updateEmployee = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as UpdateEmployeeDto;
    const result = await this.service.updateEmployee(organizationId, id, dto);
    sendSuccess(res, 'Employee updated successfully', result, 200);
  };

  public deleteEmployee = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.deleteEmployee(organizationId, id);
    sendSuccess(res, 'Employee deleted successfully', result, 200);
  };

  public getReportingTree = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.getReportingTree(organizationId, id);
    sendSuccess(res, 'Employee reporting tree retrieved successfully', result, 200);
  };

  // Skills
  public listSkills = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.listSkills(organizationId, id);
    sendSuccess(res, 'Employee skills retrieved successfully', result, 200);
  };

  public addSkill = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as CreateEmployeeSkillDto;
    const result = await this.service.addSkill(organizationId, id, dto);
    sendSuccess(res, 'Employee skill created successfully', result, 201);
  };

  public updateSkill = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id, skillId } = req.params;
    const dto = req.body as UpdateEmployeeSkillDto;
    const result = await this.service.updateSkill(organizationId, id, skillId, dto);
    sendSuccess(res, 'Employee skill updated successfully', result, 200);
  };

  public deleteSkill = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id, skillId } = req.params;
    const result = await this.service.deleteSkill(organizationId, id, skillId);
    sendSuccess(res, 'Employee skill deleted successfully', result, 200);
  };

  // Documents
  public listDocuments = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.listDocuments(organizationId, id);
    sendSuccess(res, 'Employee documents retrieved successfully', result, 200);
  };

  public uploadDocument = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as CreateEmployeeDocumentDto;
    const result = await this.service.uploadDocument(organizationId, id, dto);
    sendSuccess(res, 'Employee document uploaded successfully', result, 201);
  };

  public deleteDocument = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id, documentId } = req.params;
    const result = await this.service.deleteDocument(organizationId, id, documentId);
    sendSuccess(res, 'Employee document deleted successfully', result, 200);
  };

  // Assets
  public listAssets = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.listAssets(organizationId, id);
    sendSuccess(res, 'Employee assets retrieved successfully', result, 200);
  };

  public assignAsset = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as CreateEmployeeAssetDto;
    const result = await this.service.assignAsset(organizationId, id, dto);
    sendSuccess(res, 'Employee asset assigned successfully', result, 201);
  };

  public updateAsset = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id, assetId } = req.params;
    const dto = req.body as UpdateEmployeeAssetDto;
    const result = await this.service.updateAsset(organizationId, id, assetId, dto);
    sendSuccess(res, 'Employee asset updated successfully', result, 200);
  };

  public deleteAsset = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id, assetId } = req.params;
    const result = await this.service.deleteAsset(organizationId, id, assetId);
    sendSuccess(res, 'Employee asset unassigned successfully', result, 200);
  };
}

export const employeesController = new EmployeesController();

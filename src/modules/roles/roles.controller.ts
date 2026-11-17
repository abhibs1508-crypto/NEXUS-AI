import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { rolesService, RolesService } from './roles.service';
import {
  AssignPermissionsToRoleDto,
  CreateRoleDto,
  UpdateRoleDto,
} from './roles.types';

export class RolesController {
  constructor(private readonly service: RolesService = rolesService) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public listRoles = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const result = await this.service.listRoles(organizationId);
    sendSuccess(res, 'Roles retrieved successfully', result, 200);
  };

  public getRoleById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { roleId } = req.params;
    const result = await this.service.getRoleById(organizationId, roleId);
    sendSuccess(res, 'Role retrieved successfully', result, 200);
  };

  public listPermissions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.service.listAllPermissions();
    sendSuccess(res, 'Permissions catalog retrieved successfully', result, 200);
  };

  public createRole = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as CreateRoleDto;
    const result = await this.service.createRole(organizationId, dto);
    sendSuccess(res, 'Role created successfully', result, 201);
  };

  public updateRole = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { roleId } = req.params;
    const dto = req.body as UpdateRoleDto;
    const result = await this.service.updateRole(organizationId, roleId, dto);
    sendSuccess(res, 'Role updated successfully', result, 200);
  };

  public deleteRole = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { roleId } = req.params;
    const result = await this.service.deleteRole(organizationId, roleId);
    sendSuccess(res, 'Role deleted successfully', result, 200);
  };

  public assignPermissions = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { roleId } = req.params;
    const dto = req.body as AssignPermissionsToRoleDto;
    const result = await this.service.assignPermissionsToRole(
      organizationId,
      roleId,
      dto
    );
    sendSuccess(res, 'Permissions assigned to role successfully', result, 200);
  };
}

export const rolesController = new RolesController();

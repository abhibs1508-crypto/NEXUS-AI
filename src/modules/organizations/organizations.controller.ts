import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import {
  organizationsService,
  OrganizationsService,
} from './organizations.service';
import {
  CreateOrganizationDto,
  UpdateOrganizationDto,
  UpdateOrganizationSettingsDto,
} from './organizations.types';

export class OrganizationsController {
  constructor(
    private readonly service: OrganizationsService = organizationsService
  ) {}

  private resolveOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.params.organizationId ?? req.user.organizationId;
  }

  public createOrganization = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as CreateOrganizationDto;
    const result = await this.service.createOrganization(dto);
    sendSuccess(res, 'Organization created successfully', result, 201);
  };

  public getCurrentOrganization = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const organizationId = this.resolveOrganizationId(req);
    const result = await this.service.getOrganizationById(organizationId);
    sendSuccess(res, 'Organization retrieved successfully', result, 200);
  };

  public updateOrganization = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.resolveOrganizationId(req);
    const dto = req.body as UpdateOrganizationDto;
    const result = await this.service.updateOrganization(organizationId, dto);
    sendSuccess(res, 'Organization updated successfully', result, 200);
  };

  public getOrganizationSettings = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const organizationId = this.resolveOrganizationId(req);
    const result = await this.service.getOrganizationSettings(organizationId);
    sendSuccess(res, 'Organization settings retrieved successfully', result, 200);
  };

  public updateOrganizationSettings = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const organizationId = this.resolveOrganizationId(req);
    const dto = req.body as UpdateOrganizationSettingsDto;
    const result = await this.service.updateOrganizationSettings(organizationId, dto);
    sendSuccess(res, 'Organization settings updated successfully', result, 200);
  };
}

export const organizationsController = new OrganizationsController();

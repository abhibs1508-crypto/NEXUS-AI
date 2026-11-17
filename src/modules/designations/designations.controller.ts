import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { designationsService, DesignationsService } from './designations.service';
import {
  CreateDesignationDto,
  ListDesignationsQueryDto,
  UpdateDesignationDto,
} from './designations.types';

export class DesignationsController {
  constructor(
    private readonly service: DesignationsService = designationsService
  ) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public listDesignations = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const query = req.query as unknown as ListDesignationsQueryDto;
    const result = await this.service.listDesignations(organizationId, query);
    sendSuccess(res, 'Designations retrieved successfully', result, 200);
  };

  public getDesignationById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.getDesignationById(organizationId, id);
    sendSuccess(res, 'Designation retrieved successfully', result, 200);
  };

  public createDesignation = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as CreateDesignationDto;
    const result = await this.service.createDesignation(organizationId, dto);
    sendSuccess(res, 'Designation created successfully', result, 201);
  };

  public updateDesignation = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const dto = req.body as UpdateDesignationDto;
    const result = await this.service.updateDesignation(organizationId, id, dto);
    sendSuccess(res, 'Designation updated successfully', result, 200);
  };

  public deleteDesignation = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { id } = req.params;
    const result = await this.service.deleteDesignation(organizationId, id);
    sendSuccess(res, 'Designation deleted successfully', result, 200);
  };
}

export const designationsController = new DesignationsController();

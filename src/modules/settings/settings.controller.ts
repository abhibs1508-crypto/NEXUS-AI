import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { settingsService, SettingsService } from './settings.service';
import { UpdateOrganizationSettingsTableDto } from './settings.types';

export class SettingsController {
  constructor(private readonly service: SettingsService = settingsService) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public getSettings = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const result = await this.service.getSettings(organizationId);
    sendSuccess(res, 'Organization settings retrieved successfully', result, 200);
  };

  public updateSettings = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as UpdateOrganizationSettingsTableDto;
    const result = await this.service.updateSettings(organizationId, dto);
    sendSuccess(res, 'Organization settings updated successfully', result, 200);
  };
}

export const settingsController = new SettingsController();

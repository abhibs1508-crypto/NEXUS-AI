import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { featuresService, FeaturesService } from './features.service';
import { BulkUpdateFeatureFlagsDto, ToggleFeatureFlagDto } from './features.types';

export class FeaturesController {
  constructor(private readonly service: FeaturesService = featuresService) {}

  private getOrganizationId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }
    return req.user.organizationId;
  }

  public getFeatures = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const result = await this.service.getOrganizationFeatures(organizationId);
    sendSuccess(res, 'Organization feature flags retrieved successfully', result, 200);
  };

  public toggleFeature = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const { featureKey } = req.params;
    const dto = req.body as ToggleFeatureFlagDto;
    const result = await this.service.toggleFeatureFlag(organizationId, featureKey, dto);
    sendSuccess(res, 'Feature flag updated successfully', result, 200);
  };

  public bulkUpdateFeatures = async (req: Request, res: Response): Promise<void> => {
    const organizationId = this.getOrganizationId(req);
    const dto = req.body as BulkUpdateFeatureFlagsDto;
    const result = await this.service.bulkUpdateFeatureFlags(organizationId, dto);
    sendSuccess(res, 'Feature flags updated successfully', result, 200);
  };
}

export const featuresController = new FeaturesController();

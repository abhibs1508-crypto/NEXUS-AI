import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../core/exceptions/app-error';
import { ErrorCode } from '../core/exceptions/error-codes';
import { FeatureFlagKeyName } from '../modules/features/features.constants';
import { featuresService } from '../modules/features/features.service';

export const requireFeature = (
  featureKey: FeatureFlagKeyName | string
): RequestHandler => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;
      if (!user || !user.organizationId) {
        throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
      }

      const enabled = await featuresService.isFeatureEnabled(
        user.organizationId,
        featureKey
      );

      if (!enabled) {
        throw new ForbiddenError(
          `${featureKey} module is not enabled.`,
          ErrorCode.FEATURE_DISABLED
        );
      }

      next();
    } catch (error: unknown) {
      next(error);
    }
  };
};

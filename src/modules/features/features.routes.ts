import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { featuresController } from './features.controller';
import {
  bulkUpdateFeatureFlagsSchema,
  toggleFeatureFlagSchema,
} from './features.validation';

const router = Router();

router.use(authenticate, enforceTenantIsolation);

router.get(
  '/',
  requirePermissions(SystemPermission.ORGANIZATION_READ),
  asyncHandler(featuresController.getFeatures)
);

router.put(
  '/',
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(bulkUpdateFeatureFlagsSchema),
  asyncHandler(featuresController.bulkUpdateFeatures)
);

router.patch(
  '/:featureKey',
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(toggleFeatureFlagSchema),
  asyncHandler(featuresController.toggleFeature)
);

export const featuresRoutes = router;

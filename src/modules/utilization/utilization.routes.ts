import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { utilizationController } from './utilization.controller';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  asyncHandler(utilizationController.getUtilization)
);

router.get(
  '/heatmap',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  asyncHandler(utilizationController.getHeatmap)
);

export const utilizationRoutes = router;

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { performanceController } from './performance.controller';
import { createPromotionSchema, updatePromotionStatusSchema } from './performance.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.get(
  '/summary',
  requireAnyPermission(
    SystemPermission.TALENT_READ,
    SystemPermission.TALENT_MANAGE,
    SystemPermission.REVIEW_READ
  ),
  asyncHandler(performanceController.getSummary)
);

router.get(
  '/promotion-readiness',
  requireAnyPermission(
    SystemPermission.PROMOTION_MANAGE,
    SystemPermission.TALENT_READ,
    SystemPermission.TALENT_MANAGE
  ),
  asyncHandler(performanceController.getPromotionReadinessList)
);

router.post(
  '/promotions',
  requirePermissions(SystemPermission.PROMOTION_MANAGE),
  validateRequest(createPromotionSchema),
  asyncHandler(performanceController.createPromotionRecommendation)
);

router.patch(
  '/promotions/:id/status',
  requirePermissions(SystemPermission.PROMOTION_MANAGE),
  validateRequest(updatePromotionStatusSchema),
  asyncHandler(performanceController.updatePromotionStatus)
);

export const performanceRoutes = router;

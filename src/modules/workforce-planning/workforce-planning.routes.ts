import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workforcePlanningController } from './workforce-planning.controller';
import { forecastQuerySchema, generateForecastSchema } from './workforce-planning.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/forecast',
  requireAnyPermission(SystemPermission.WORKFORCE_READ, SystemPermission.WORKFORCE_MANAGE),
  validateRequest(forecastQuerySchema),
  asyncHandler(workforcePlanningController.getForecast)
);

router.post(
  '/forecast',
  requirePermissions(SystemPermission.WORKFORCE_MANAGE),
  validateRequest(generateForecastSchema),
  asyncHandler(workforcePlanningController.generateForecast)
);

router.get(
  '/demand',
  requireAnyPermission(SystemPermission.WORKFORCE_READ, SystemPermission.WORKFORCE_MANAGE),
  validateRequest(forecastQuerySchema),
  asyncHandler(workforcePlanningController.getDemand)
);

router.get(
  '/skill-gap',
  requireAnyPermission(SystemPermission.WORKFORCE_READ, SystemPermission.WORKFORCE_MANAGE),
  asyncHandler(workforcePlanningController.getSkillGap)
);

router.get(
  '/dashboard',
  requireAnyPermission(SystemPermission.WORKFORCE_READ, SystemPermission.WORKFORCE_MANAGE),
  asyncHandler(workforcePlanningController.getDashboard)
);

router.get(
  '/executive-command-center',
  requireAnyPermission(SystemPermission.WORKFORCE_READ, SystemPermission.WORKFORCE_MANAGE),
  asyncHandler(workforcePlanningController.getExecutiveCommandCenter)
);

export const workforcePlanningRoutes = router;

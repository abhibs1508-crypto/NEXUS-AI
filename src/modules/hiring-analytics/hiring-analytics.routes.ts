import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { hiringAnalyticsController } from './hiring-analytics.controller';
import { hiringForecastQuerySchema } from './hiring-analytics.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/summary',
  requireAnyPermission(SystemPermission.HIRING_ANALYTICS_READ, SystemPermission.REQUISITION_READ),
  asyncHandler(hiringAnalyticsController.getSummary)
);

// Mandatory Enhancement 5: Recruitment Forecasting (30, 60, 90, 180 days)
router.get(
  '/forecast',
  requireAnyPermission(SystemPermission.HIRING_ANALYTICS_READ, SystemPermission.WORKFORCE_READ),
  validateRequest(hiringForecastQuerySchema),
  asyncHandler(hiringAnalyticsController.getForecast)
);

router.get(
  '/velocity',
  requireAnyPermission(SystemPermission.HIRING_ANALYTICS_READ, SystemPermission.REQUISITION_READ),
  asyncHandler(hiringAnalyticsController.getVelocity)
);

export const hiringAnalyticsRoutes = router;

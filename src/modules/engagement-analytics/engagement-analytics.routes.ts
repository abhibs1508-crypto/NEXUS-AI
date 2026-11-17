import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { engagementAnalyticsController } from './engagement-analytics.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/dashboard',
  requirePermissions(SystemPermission.ANALYTICS_READ),
  engagementAnalyticsController.getDashboard
);

router.post(
  '/snapshots',
  requirePermissions(SystemPermission.ANALYTICS_READ),
  engagementAnalyticsController.createSnapshot
);

export { router as engagementAnalyticsRoutes };

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowAnalyticsController } from './workflow-analytics.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/dashboard',
  requirePermissions(SystemPermission.WORKFLOW_ANALYTICS_READ),
  workflowAnalyticsController.getDashboard
);

router.post(
  '/snapshots',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowAnalyticsController.captureSnapshot
);

router.get(
  '/snapshots',
  requirePermissions(SystemPermission.WORKFLOW_ANALYTICS_READ),
  workflowAnalyticsController.getSnapshots
);

export const workflowAnalyticsRoutes = router;

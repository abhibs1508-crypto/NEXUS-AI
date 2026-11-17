import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { engagementController } from './engagement.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/me',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  engagementController.getMyScore
);

router.get(
  '/overview',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  engagementController.getOrganizationOverview
);

router.get(
  '/users/:userId',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  engagementController.getUserScore
);

export { router as engagementRoutes };

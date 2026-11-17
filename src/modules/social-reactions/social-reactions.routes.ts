import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { socialReactionsController } from './social-reactions.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/analytics',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  socialReactionsController.getAnalytics
);

export { router as socialReactionsRoutes };

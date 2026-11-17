import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { employeeFeedbackController } from './employee-feedback.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.post(
  '/',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  employeeFeedbackController.submitFeedback
);

router.get(
  '/',
  requirePermissions(SystemPermission.SENTIMENT_READ),
  employeeFeedbackController.listFeedback
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.SENTIMENT_READ),
  employeeFeedbackController.getFeedbackById
);

router.put(
  '/:id/action',
  requirePermissions(SystemPermission.SENTIMENT_READ),
  employeeFeedbackController.actionFeedback
);

export { router as employeeFeedbackRoutes };

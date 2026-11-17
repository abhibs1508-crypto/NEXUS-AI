import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { employeeSentimentController } from './employee-sentiment.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/latest',
  requirePermissions(SystemPermission.SENTIMENT_READ),
  employeeSentimentController.getLatest
);

router.post(
  '/snapshots',
  requirePermissions(SystemPermission.SENTIMENT_READ),
  employeeSentimentController.generateSnapshot
);

router.get(
  '/trends',
  requirePermissions(SystemPermission.SENTIMENT_READ),
  employeeSentimentController.getTrends
);

export { router as employeeSentimentRoutes };

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { recognitionController } from './recognition.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/awards',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  recognitionController.listAwards
);

router.get(
  '/awards/:id',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  recognitionController.getAwardById
);

router.post(
  '/awards',
  requirePermissions(SystemPermission.RECOGNITION_MANAGE),
  recognitionController.grantRecognition
);

router.get(
  '/leaderboard',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  recognitionController.getLeaderboard
);

router.post(
  '/nominations',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  recognitionController.createNomination
);

router.put(
  '/nominations/:id/review',
  requirePermissions(SystemPermission.RECOGNITION_MANAGE),
  recognitionController.reviewNomination
);

router.get(
  '/categories',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  recognitionController.listCategories
);

router.post(
  '/categories',
  requirePermissions(SystemPermission.RECOGNITION_MANAGE),
  recognitionController.createCategory
);

router.get(
  '/performance-impact/:employeeId',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  recognitionController.getPerformanceImpact
);

export { router as recognitionRoutes };

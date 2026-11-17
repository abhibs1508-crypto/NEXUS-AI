import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { onboardingController } from './onboarding.controller';
import {
  addOnboardingTaskSchema,
  convertCandidateSchema,
  getOnboardingByIdSchema,
  listOnboardingsSchema,
  updateOnboardingTaskSchema,
  verifyOnboardingTaskSchema,
} from './onboarding.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

// Atomic Candidate Conversion
router.post(
  '/convert',
  requirePermissions(SystemPermission.ONBOARDING_MANAGE),
  validateRequest(convertCandidateSchema),
  asyncHandler(onboardingController.convertCandidate)
);

// Workflows
router.get(
  '/workflows',
  requireAnyPermission(SystemPermission.ONBOARDING_READ, SystemPermission.ONBOARDING_MANAGE),
  validateRequest(listOnboardingsSchema),
  asyncHandler(onboardingController.list)
);

router.get(
  '/workflows/:id',
  requireAnyPermission(SystemPermission.ONBOARDING_READ, SystemPermission.ONBOARDING_MANAGE),
  validateRequest(getOnboardingByIdSchema),
  asyncHandler(onboardingController.getById)
);

router.post(
  '/workflows/:id/tasks',
  requirePermissions(SystemPermission.ONBOARDING_MANAGE),
  validateRequest(addOnboardingTaskSchema),
  asyncHandler(onboardingController.addTask)
);

router.patch(
  '/workflows/:id/tasks/:taskId',
  requireAnyPermission(SystemPermission.ONBOARDING_READ, SystemPermission.ONBOARDING_MANAGE),
  validateRequest(updateOnboardingTaskSchema),
  asyncHandler(onboardingController.updateTask)
);

router.post(
  '/workflows/:id/tasks/:taskId/verify',
  requirePermissions(SystemPermission.ONBOARDING_MANAGE),
  validateRequest(verifyOnboardingTaskSchema),
  asyncHandler(onboardingController.verifyTask)
);

export const onboardingRoutes = router;

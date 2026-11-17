import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { reviewsController } from './reviews.controller';
import {
  createReviewCycleSchema,
  getPerformanceReviewSchema,
  startReviewCycleSchema,
  submitManagerReviewSchema,
  submitSelfAssessmentSchema,
} from './reviews.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.post(
  '/cycles',
  requirePermissions(SystemPermission.REVIEW_MANAGE),
  validateRequest(createReviewCycleSchema),
  asyncHandler(reviewsController.createCycle)
);

router.get(
  '/cycles',
  requireAnyPermission(SystemPermission.REVIEW_READ, SystemPermission.REVIEW_MANAGE),
  asyncHandler(reviewsController.listCycles)
);

router.post(
  '/cycles/:id/start',
  requirePermissions(SystemPermission.REVIEW_MANAGE),
  validateRequest(startReviewCycleSchema),
  asyncHandler(reviewsController.startCycle)
);

router.post(
  '/:id/self',
  requireAnyPermission(SystemPermission.REVIEW_READ, SystemPermission.REVIEW_MANAGE),
  validateRequest(submitSelfAssessmentSchema),
  asyncHandler(reviewsController.submitSelfAssessment)
);

router.post(
  '/:id/manager',
  requirePermissions(SystemPermission.REVIEW_MANAGE),
  validateRequest(submitManagerReviewSchema),
  asyncHandler(reviewsController.submitManagerReview)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.REVIEW_READ, SystemPermission.REVIEW_MANAGE),
  validateRequest(getPerformanceReviewSchema),
  asyncHandler(reviewsController.getPerformanceReview)
);

export const reviewsRoutes = router;

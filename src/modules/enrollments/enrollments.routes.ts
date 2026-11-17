import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { enrollmentsController } from './enrollments.controller';
import {
  createEnrollmentSchema,
  getEnrollmentByIdSchema,
  listEnrollmentsSchema,
  submitAssessmentAttemptSchema,
  updateContentProgressSchema,
} from './enrollments.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// My enrollments
router.get('/me', asyncHandler(enrollmentsController.getMyEnrollments));
router.get('/my', asyncHandler(enrollmentsController.getMyEnrollments));

// List enrollments
router.get(
  '/',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(listEnrollmentsSchema),
  asyncHandler(enrollmentsController.list)
);

// Enroll in course
router.post(
  '/',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(createEnrollmentSchema),
  asyncHandler(enrollmentsController.enroll)
);

// Get enrollment by id
router.get(
  '/:id',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.LEARNING_READ),
  validateRequest(getEnrollmentByIdSchema),
  asyncHandler(enrollmentsController.getById)
);

// Update progress
router.post(
  '/:id/progress',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(updateContentProgressSchema),
  asyncHandler(enrollmentsController.updateProgress)
);

router.patch(
  '/:id/progress',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(updateContentProgressSchema),
  asyncHandler(enrollmentsController.updateProgress)
);

// Submit assessment attempt
router.post(
  '/:id/assessments/:assessmentId/attempt',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(submitAssessmentAttemptSchema),
  asyncHandler(enrollmentsController.submitAssessmentAttempt)
);

router.post(
  '/:id/assessments/:assessmentId/submit',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(submitAssessmentAttemptSchema),
  asyncHandler(enrollmentsController.submitAssessmentAttempt)
);

export const enrollmentsRoutes = router;

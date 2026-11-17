import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { feedbackController } from './feedback.controller';
import {
  createFeedbackRequestSchema,
  getEmployeeFeedbackSchema,
  submitFeedbackResponseSchema,
} from './feedback.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.post(
  '/request',
  requirePermissions(SystemPermission.FEEDBACK_MANAGE),
  validateRequest(createFeedbackRequestSchema),
  asyncHandler(feedbackController.requestFeedback)
);

router.post(
  '/submit',
  requireAnyPermission(SystemPermission.FEEDBACK_READ, SystemPermission.FEEDBACK_MANAGE),
  validateRequest(submitFeedbackResponseSchema),
  asyncHandler(feedbackController.submitFeedback)
);

router.get(
  '/employee/:employeeId',
  requireAnyPermission(SystemPermission.FEEDBACK_READ, SystemPermission.FEEDBACK_MANAGE),
  validateRequest(getEmployeeFeedbackSchema),
  asyncHandler(feedbackController.getEmployeeFeedback)
);

export const feedbackRoutes = router;

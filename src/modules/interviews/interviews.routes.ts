import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { interviewsController } from './interviews.controller';
import {
  getInterviewByIdSchema,
  listInterviewsSchema,
  scheduleInterviewSchema,
  submitInterviewFeedbackSchema,
} from './interviews.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.INTERVIEW_READ, SystemPermission.INTERVIEW_MANAGE),
  validateRequest(listInterviewsSchema),
  asyncHandler(interviewsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.INTERVIEW_MANAGE),
  validateRequest(scheduleInterviewSchema),
  asyncHandler(interviewsController.schedule)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.INTERVIEW_READ, SystemPermission.INTERVIEW_MANAGE),
  validateRequest(getInterviewByIdSchema),
  asyncHandler(interviewsController.getById)
);

router.post(
  '/:id/feedback',
  requireAnyPermission(SystemPermission.INTERVIEW_EVALUATE, SystemPermission.INTERVIEW_MANAGE),
  validateRequest(submitInterviewFeedbackSchema),
  asyncHandler(interviewsController.submitFeedback)
);

router.get(
  '/:id/consensus',
  requireAnyPermission(SystemPermission.INTERVIEW_READ, SystemPermission.INTERVIEW_MANAGE),
  validateRequest(getInterviewByIdSchema),
  asyncHandler(interviewsController.getConsensus)
);

export const interviewsRoutes = router;

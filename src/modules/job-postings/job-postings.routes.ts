import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { jobPostingsController } from './job-postings.controller';
import {
  createJobPostingSchema,
  getJobPostingByIdSchema,
  listJobPostingsSchema,
  publishJobPostingSchema,
  updateJobPostingSchema,
} from './job-postings.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.JOB_POSTING_READ, SystemPermission.JOB_POSTING_MANAGE),
  validateRequest(listJobPostingsSchema),
  asyncHandler(jobPostingsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.JOB_POSTING_MANAGE),
  validateRequest(createJobPostingSchema),
  asyncHandler(jobPostingsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.JOB_POSTING_READ, SystemPermission.JOB_POSTING_MANAGE),
  validateRequest(getJobPostingByIdSchema),
  asyncHandler(jobPostingsController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.JOB_POSTING_MANAGE),
  validateRequest(updateJobPostingSchema),
  asyncHandler(jobPostingsController.update)
);

router.post(
  '/:id/publish',
  requirePermissions(SystemPermission.JOB_POSTING_MANAGE),
  validateRequest(publishJobPostingSchema),
  asyncHandler(jobPostingsController.publish)
);

export const jobPostingsRoutes = router;

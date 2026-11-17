import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { recruitersController } from './recruiters.controller';
import {
  createRecruiterSchema,
  getRecruiterByIdSchema,
  listRecruitersSchema,
  recordRecruiterMetricsSchema,
} from './recruiters.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

// Mandatory Enhancement 4: Recruiter leaderboard
router.get(
  '/leaderboard',
  requireAnyPermission(SystemPermission.RECRUITER_READ, SystemPermission.RECRUITER_MANAGE),
  asyncHandler(recruitersController.getLeaderboard)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.RECRUITER_READ, SystemPermission.RECRUITER_MANAGE),
  validateRequest(listRecruitersSchema),
  asyncHandler(recruitersController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.RECRUITER_MANAGE),
  validateRequest(createRecruiterSchema),
  asyncHandler(recruitersController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.RECRUITER_READ, SystemPermission.RECRUITER_MANAGE),
  validateRequest(getRecruiterByIdSchema),
  asyncHandler(recruitersController.getById)
);

router.post(
  '/:id/metrics',
  requirePermissions(SystemPermission.RECRUITER_MANAGE),
  validateRequest(recordRecruiterMetricsSchema),
  asyncHandler(recruitersController.recordMetrics)
);

export const recruitersRoutes = router;

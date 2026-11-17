import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { applicationsController } from './applications.controller';
import {
  advanceApplicationStageSchema,
  createApplicationSchema,
  getApplicationByIdSchema,
  listApplicationsSchema,
  rejectApplicationSchema,
} from './applications.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/pipeline-board',
  requireAnyPermission(SystemPermission.APPLICATION_READ, SystemPermission.APPLICATION_MANAGE),
  asyncHandler(applicationsController.getPipelineBoard)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.APPLICATION_READ, SystemPermission.APPLICATION_MANAGE),
  validateRequest(listApplicationsSchema),
  asyncHandler(applicationsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.APPLICATION_MANAGE),
  validateRequest(createApplicationSchema),
  asyncHandler(applicationsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.APPLICATION_READ, SystemPermission.APPLICATION_MANAGE),
  validateRequest(getApplicationByIdSchema),
  asyncHandler(applicationsController.getById)
);

router.post(
  '/:id/advance',
  requirePermissions(SystemPermission.APPLICATION_MANAGE),
  validateRequest(advanceApplicationStageSchema),
  asyncHandler(applicationsController.advanceStage)
);

router.post(
  '/:id/reject',
  requirePermissions(SystemPermission.APPLICATION_MANAGE),
  validateRequest(rejectApplicationSchema),
  asyncHandler(applicationsController.reject)
);

export const applicationsRoutes = router;

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { okrsController } from './okrs.controller';
import {
  addKeyResultSchema,
  createObjectiveSchema,
  getObjectiveByIdSchema,
  listObjectivesQuerySchema,
  updateKeyResultSchema,
} from './okrs.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.post(
  '/',
  requirePermissions(SystemPermission.OKR_MANAGE),
  validateRequest(createObjectiveSchema),
  asyncHandler(okrsController.createObjective)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.OKR_READ, SystemPermission.OKR_MANAGE),
  validateRequest(listObjectivesQuerySchema),
  asyncHandler(okrsController.listObjectives)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.OKR_READ, SystemPermission.OKR_MANAGE),
  validateRequest(getObjectiveByIdSchema),
  asyncHandler(okrsController.getObjectiveById)
);

router.post(
  '/:id/key-results',
  requirePermissions(SystemPermission.OKR_MANAGE),
  validateRequest(addKeyResultSchema),
  asyncHandler(okrsController.addKeyResult)
);

router.patch(
  '/key-results/:id',
  requirePermissions(SystemPermission.OKR_MANAGE),
  validateRequest(updateKeyResultSchema),
  asyncHandler(okrsController.updateKeyResult)
);

export const okrsRoutes = router;

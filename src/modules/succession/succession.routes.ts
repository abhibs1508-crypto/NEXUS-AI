import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { successionController } from './succession.controller';
import {
  createSuccessionPlanSchema,
  getSuccessionPlanByIdSchema,
  listSuccessionPlansSchema,
  nominateSuccessorCandidateSchema,
} from './succession.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.SUCCESSION_READ, SystemPermission.SUCCESSION_MANAGE),
  validateRequest(listSuccessionPlansSchema),
  asyncHandler(successionController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.SUCCESSION_MANAGE),
  validateRequest(createSuccessionPlanSchema),
  asyncHandler(successionController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.SUCCESSION_READ, SystemPermission.SUCCESSION_MANAGE),
  validateRequest(getSuccessionPlanByIdSchema),
  asyncHandler(successionController.getById)
);

router.post(
  '/:id/candidates',
  requirePermissions(SystemPermission.SUCCESSION_MANAGE),
  validateRequest(nominateSuccessorCandidateSchema),
  asyncHandler(successionController.nominateSuccessor)
);

router.get(
  '/:id/risk',
  requireAnyPermission(SystemPermission.SUCCESSION_READ, SystemPermission.SUCCESSION_MANAGE),
  validateRequest(getSuccessionPlanByIdSchema),
  asyncHandler(successionController.getVacancyRisk)
);

export const successionRoutes = router;

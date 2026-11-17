import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { internalMobilityController } from './internal-mobility.controller';
import {
  createInternalPostingSchema,
  managerApprovalSchema,
  recordCareerMoveSchema,
  submitInternalApplicationSchema,
} from './internal-mobility.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/postings',
  requireAnyPermission(SystemPermission.INTERNAL_MOBILITY_READ, SystemPermission.INTERNAL_MOBILITY_MANAGE),
  asyncHandler(internalMobilityController.listPostings)
);

router.post(
  '/postings',
  requirePermissions(SystemPermission.INTERNAL_MOBILITY_MANAGE),
  validateRequest(createInternalPostingSchema),
  asyncHandler(internalMobilityController.createPosting)
);

router.post(
  '/apply',
  requireAnyPermission(SystemPermission.INTERNAL_MOBILITY_READ, SystemPermission.INTERNAL_MOBILITY_MANAGE),
  validateRequest(submitInternalApplicationSchema),
  asyncHandler(internalMobilityController.apply)
);

router.post(
  '/applications/:id/manager-approval',
  requirePermissions(SystemPermission.INTERNAL_MOBILITY_MANAGE),
  validateRequest(managerApprovalSchema),
  asyncHandler(internalMobilityController.managerApproval)
);

router.post(
  '/career-moves',
  requirePermissions(SystemPermission.INTERNAL_MOBILITY_MANAGE),
  validateRequest(recordCareerMoveSchema),
  asyncHandler(internalMobilityController.recordCareerMove)
);

router.get(
  '/career-moves',
  requireAnyPermission(SystemPermission.INTERNAL_MOBILITY_READ, SystemPermission.INTERNAL_MOBILITY_MANAGE),
  asyncHandler(internalMobilityController.listCareerMoves)
);

export const internalMobilityRoutes = router;

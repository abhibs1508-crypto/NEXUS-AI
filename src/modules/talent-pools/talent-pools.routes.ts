import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { talentPoolsController } from './talent-pools.controller';
import {
  addCandidateToPoolSchema,
  createTalentPoolSchema,
  getTalentPoolByIdSchema,
  listTalentPoolsSchema,
  removeCandidateFromPoolSchema,
} from './talent-pools.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.TALENT_POOL_READ, SystemPermission.TALENT_POOL_MANAGE),
  validateRequest(listTalentPoolsSchema),
  asyncHandler(talentPoolsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.TALENT_POOL_MANAGE),
  validateRequest(createTalentPoolSchema),
  asyncHandler(talentPoolsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.TALENT_POOL_READ, SystemPermission.TALENT_POOL_MANAGE),
  validateRequest(getTalentPoolByIdSchema),
  asyncHandler(talentPoolsController.getById)
);

router.post(
  '/:id/candidates',
  requirePermissions(SystemPermission.TALENT_POOL_MANAGE),
  validateRequest(addCandidateToPoolSchema),
  asyncHandler(talentPoolsController.addCandidate)
);

router.delete(
  '/:id/candidates/:candidateId',
  requirePermissions(SystemPermission.TALENT_POOL_MANAGE),
  validateRequest(removeCandidateFromPoolSchema),
  asyncHandler(talentPoolsController.removeCandidate)
);

export const talentPoolsRoutes = router;

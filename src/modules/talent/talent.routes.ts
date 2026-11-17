import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { talentController } from './talent.controller';
import { calculateTalentProfileSchema, getTalentProfileSchema } from './talent.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.get(
  '/9-box',
  requireAnyPermission(SystemPermission.TALENT_READ, SystemPermission.TALENT_MANAGE),
  asyncHandler(talentController.getNineBoxGrid)
);

router.get(
  '/attrition-risk',
  requireAnyPermission(SystemPermission.TALENT_READ, SystemPermission.TALENT_MANAGE),
  asyncHandler(talentController.getAttritionRiskList)
);

router.get(
  '/profile/:employeeId',
  requireAnyPermission(SystemPermission.TALENT_READ, SystemPermission.TALENT_MANAGE),
  validateRequest(getTalentProfileSchema),
  asyncHandler(talentController.getProfile)
);

router.post(
  '/calculate/:employeeId',
  requirePermissions(SystemPermission.TALENT_MANAGE),
  validateRequest(calculateTalentProfileSchema),
  asyncHandler(talentController.calculateProfile)
);

export const talentRoutes = router;

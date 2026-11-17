import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { referralsController } from './referrals.controller';
import {
  createReferralSchema,
  getReferralByIdSchema,
  listReferralsSchema,
  updateReferralBonusSchema,
} from './referrals.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.REFERRAL_READ, SystemPermission.REFERRAL_MANAGE),
  validateRequest(listReferralsSchema),
  asyncHandler(referralsController.list)
);

router.post(
  '/',
  requireAnyPermission(SystemPermission.REFERRAL_CREATE, SystemPermission.REFERRAL_MANAGE),
  validateRequest(createReferralSchema),
  asyncHandler(referralsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.REFERRAL_READ, SystemPermission.REFERRAL_MANAGE),
  validateRequest(getReferralByIdSchema),
  asyncHandler(referralsController.getById)
);

router.patch(
  '/:id/bonus',
  requirePermissions(SystemPermission.REFERRAL_MANAGE),
  validateRequest(updateReferralBonusSchema),
  asyncHandler(referralsController.updateBonus)
);

export const referralsRoutes = router;

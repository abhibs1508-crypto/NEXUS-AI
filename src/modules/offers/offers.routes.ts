import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { offersController } from './offers.controller';
import {
  approveOfferSchema,
  createOfferSchema,
  getOfferByIdSchema,
  listOffersSchema,
  respondOfferSchema,
} from './offers.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.OFFER_READ, SystemPermission.OFFER_MANAGE),
  validateRequest(listOffersSchema),
  asyncHandler(offersController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.OFFER_MANAGE),
  validateRequest(createOfferSchema),
  asyncHandler(offersController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.OFFER_READ, SystemPermission.OFFER_MANAGE),
  validateRequest(getOfferByIdSchema),
  asyncHandler(offersController.getById)
);

router.post(
  '/:id/approve',
  requireAnyPermission(SystemPermission.OFFER_APPROVE, SystemPermission.OFFER_MANAGE),
  validateRequest(approveOfferSchema),
  asyncHandler(offersController.approve)
);

router.post(
  '/:id/extend',
  requirePermissions(SystemPermission.OFFER_MANAGE),
  validateRequest(getOfferByIdSchema),
  asyncHandler(offersController.extend)
);

router.post(
  '/:id/respond',
  requireAnyPermission(SystemPermission.OFFER_READ, SystemPermission.OFFER_MANAGE),
  validateRequest(respondOfferSchema),
  asyncHandler(offersController.respond)
);

export const offersRoutes = router;

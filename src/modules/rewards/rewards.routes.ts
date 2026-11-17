import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { rewardsController } from './rewards.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/catalog',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  rewardsController.listCatalog
);

router.get(
  '/catalog/:id',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  rewardsController.getCatalogItemById
);

router.post(
  '/catalog',
  requirePermissions(SystemPermission.REWARD_MANAGE),
  rewardsController.createCatalogItem
);

router.put(
  '/catalog/:id',
  requirePermissions(SystemPermission.REWARD_MANAGE),
  rewardsController.updateCatalogItem
);

router.get(
  '/wallet/me',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  rewardsController.getMyWallet
);

router.post(
  '/redeem',
  requirePermissions(SystemPermission.RECOGNITION_READ),
  rewardsController.redeemReward
);

router.put(
  '/redemptions/:id/status',
  requirePermissions(SystemPermission.REWARD_MANAGE),
  rewardsController.updateRedemptionStatus
);

export { router as rewardsRoutes };

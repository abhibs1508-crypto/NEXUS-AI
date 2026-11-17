import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowDelegationsController } from './workflow-delegations.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowDelegationsController.getDelegations
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowDelegationsController.getDelegationById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_DELEGATE),
  workflowDelegationsController.createDelegation
);

router.post(
  '/:id/revoke',
  requirePermissions(SystemPermission.WORKFLOW_DELEGATE),
  workflowDelegationsController.revokeDelegation
);

export const workflowDelegationsRoutes = router;

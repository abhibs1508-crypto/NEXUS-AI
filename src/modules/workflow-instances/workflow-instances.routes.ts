import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowInstancesController } from './workflow-instances.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowInstancesController.getInstances
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowInstancesController.getInstanceById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowInstancesController.createInstance
);

router.post(
  '/:id/cancel',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowInstancesController.cancelInstance
);

router.post(
  '/:id/comments',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowInstancesController.addComment
);

export const workflowInstancesRoutes = router;

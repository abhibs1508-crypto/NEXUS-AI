import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowInstanceStepsController } from './workflow-instance-steps.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/instance/:instanceId',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowInstanceStepsController.getStepsByInstance
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowInstanceStepsController.getStepById
);

router.post(
  '/:id/assign',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowInstanceStepsController.assignStep
);

router.post(
  '/:id/assignments/:assignmentId/claim',
  requirePermissions(SystemPermission.WORKFLOW_APPROVE),
  workflowInstanceStepsController.claimAssignment
);

export const workflowInstanceStepsRoutes = router;

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowStepsController } from './workflow-steps.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/version/:versionId',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowStepsController.getStepsByVersion
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowStepsController.getStepById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowStepsController.createStep
);

router.put(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowStepsController.updateStep
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowStepsController.deleteStep
);

export const workflowStepsRoutes = router;

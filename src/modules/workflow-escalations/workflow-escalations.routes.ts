import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowEscalationsController } from './workflow-escalations.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowEscalationsController.getEscalations
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowEscalationsController.getEscalationById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowEscalationsController.triggerEscalation
);

router.post(
  '/evaluate-pending',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowEscalationsController.evaluatePending
);

router.post(
  '/:id/resolve',
  requirePermissions(SystemPermission.WORKFLOW_MANAGE),
  workflowEscalationsController.resolveEscalation
);

export const workflowEscalationsRoutes = router;

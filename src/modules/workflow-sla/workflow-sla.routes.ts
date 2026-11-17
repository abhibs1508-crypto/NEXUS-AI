import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowSlaController } from './workflow-sla.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/metrics',
  requirePermissions(SystemPermission.WORKFLOW_ANALYTICS_READ),
  workflowSlaController.getMetrics
);

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowSlaController.getRules
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowSlaController.getRuleById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_RULE_MANAGE),
  workflowSlaController.createRule
);

router.put(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_RULE_MANAGE),
  workflowSlaController.updateRule
);

router.post(
  '/instances/:id/evaluate',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowSlaController.evaluateInstance
);

export const workflowSlaRoutes = router;

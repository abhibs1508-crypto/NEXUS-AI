import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowRulesController } from './workflow-rules.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowRulesController.getRules
);

router.post(
  '/evaluate',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowRulesController.evaluateRule
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowRulesController.getRuleById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_RULE_MANAGE),
  workflowRulesController.createRule
);

router.put(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_RULE_MANAGE),
  workflowRulesController.updateRule
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_RULE_MANAGE),
  workflowRulesController.deleteRule
);

export const workflowRulesRoutes = router;

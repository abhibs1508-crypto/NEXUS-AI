import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowApprovalsController } from './workflow-approvals.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/pending',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowApprovalsController.getPendingApprovals
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowApprovalsController.getApprovalById
);

router.post(
  '/:id/decide',
  requirePermissions(SystemPermission.WORKFLOW_APPROVE),
  workflowApprovalsController.submitDecision
);

router.post(
  '/:id/decision',
  requirePermissions(SystemPermission.WORKFLOW_APPROVE),
  workflowApprovalsController.submitDecision
);

export const workflowApprovalsRoutes = router;

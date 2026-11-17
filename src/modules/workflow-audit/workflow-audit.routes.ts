import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowAuditController } from './workflow-audit.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_AUDIT),
  workflowAuditController.getAuditEvents
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_AUDIT),
  workflowAuditController.getAuditEventById
);

export const workflowAuditRoutes = router;

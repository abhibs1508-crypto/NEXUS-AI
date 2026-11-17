import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { workflowTemplatesController } from './workflow-templates.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags (HRMS AND WORKFLOW_ENGINE)
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.WORKFLOW_ENGINE));

router.get(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowTemplatesController.getTemplates
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_READ),
  workflowTemplatesController.getTemplateById
);

router.post(
  '/',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowTemplatesController.createTemplate
);

router.post(
  '/seed-defaults',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowTemplatesController.seedDefaults
);

router.put(
  '/:id',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowTemplatesController.updateTemplate
);

router.post(
  '/:id/versions',
  requirePermissions(SystemPermission.WORKFLOW_TEMPLATE_MANAGE),
  workflowTemplatesController.createNewVersion
);

export const workflowTemplatesRoutes = router;

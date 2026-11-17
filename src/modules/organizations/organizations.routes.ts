import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { organizationsController } from './organizations.controller';
import {
  createOrganizationSchema,
  organizationIdParamSchema,
  updateOrganizationSchema,
  updateOrganizationSettingsSchema,
} from './organizations.validation';

const router = Router();

router.use(authenticate);

// Create a new organization (SUPER_ADMIN or users with organization.create)
router.post(
  '/',
  requirePermissions(SystemPermission.ORGANIZATION_CREATE),
  validateRequest(createOrganizationSchema),
  asyncHandler(organizationsController.createOrganization)
);

// Current tenant organization routes
router.get(
  '/current',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_READ),
  asyncHandler(organizationsController.getCurrentOrganization)
);

router.patch(
  '/current',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(updateOrganizationSchema),
  asyncHandler(organizationsController.updateOrganization)
);

router.get(
  '/current/settings',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_READ),
  asyncHandler(organizationsController.getOrganizationSettings)
);

router.patch(
  '/current/settings',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(updateOrganizationSettingsSchema),
  asyncHandler(organizationsController.updateOrganizationSettings)
);

// Explicit organizationId routes (enforced by tenant isolation or SUPER_ADMIN)
router.get(
  '/:organizationId',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_READ),
  validateRequest(organizationIdParamSchema),
  asyncHandler(organizationsController.getCurrentOrganization)
);

router.patch(
  '/:organizationId',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(updateOrganizationSchema),
  asyncHandler(organizationsController.updateOrganization)
);

router.get(
  '/:organizationId/settings',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_READ),
  validateRequest(organizationIdParamSchema),
  asyncHandler(organizationsController.getOrganizationSettings)
);

router.patch(
  '/:organizationId/settings',
  enforceTenantIsolation,
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(updateOrganizationSettingsSchema),
  asyncHandler(organizationsController.updateOrganizationSettings)
);

export const organizationsRoutes = router;

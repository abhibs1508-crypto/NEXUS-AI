import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { settingsController } from './settings.controller';
import { updateSettingsSchema } from './settings.validation';

const router = Router();

router.use(authenticate, enforceTenantIsolation);

router.get(
  '/',
  requirePermissions(SystemPermission.ORGANIZATION_READ),
  asyncHandler(settingsController.getSettings)
);

router.patch(
  '/',
  requirePermissions(SystemPermission.ORGANIZATION_UPDATE),
  validateRequest(updateSettingsSchema),
  asyncHandler(settingsController.updateSettings)
);

export const settingsRoutes = router;

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { rolesController } from './roles.controller';
import {
  assignPermissionsSchema,
  createRoleSchema,
  roleIdParamSchema,
  updateRoleSchema,
} from './roles.validation';

const router = Router();

router.use(authenticate, enforceTenantIsolation);

router.get(
  '/permissions',
  requirePermissions(SystemPermission.ROLE_READ),
  asyncHandler(rolesController.listPermissions)
);

router.get(
  '/',
  requirePermissions(SystemPermission.ROLE_READ),
  asyncHandler(rolesController.listRoles)
);

router.post(
  '/',
  requirePermissions(SystemPermission.ROLE_CREATE),
  validateRequest(createRoleSchema),
  asyncHandler(rolesController.createRole)
);

router.get(
  '/:roleId',
  requirePermissions(SystemPermission.ROLE_READ),
  validateRequest(roleIdParamSchema),
  asyncHandler(rolesController.getRoleById)
);

router.patch(
  '/:roleId',
  requirePermissions(SystemPermission.ROLE_UPDATE),
  validateRequest(updateRoleSchema),
  asyncHandler(rolesController.updateRole)
);

router.delete(
  '/:roleId',
  requirePermissions(SystemPermission.ROLE_DELETE),
  validateRequest(roleIdParamSchema),
  asyncHandler(rolesController.deleteRole)
);

router.put(
  '/:roleId/permissions',
  requirePermissions(SystemPermission.PERMISSION_ASSIGN),
  validateRequest(assignPermissionsSchema),
  asyncHandler(rolesController.assignPermissions)
);

router.post(
  '/:roleId/permissions',
  requirePermissions(SystemPermission.PERMISSION_ASSIGN),
  validateRequest(assignPermissionsSchema),
  asyncHandler(rolesController.assignPermissions)
);

export const rolesRoutes = router;

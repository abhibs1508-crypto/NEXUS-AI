import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { usersController } from './users.controller';
import {
  assignUserRolesSchema,
  createUserSchema,
  inviteUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamSchema,
} from './users.validation';

const router = Router();

router.use(authenticate, enforceTenantIsolation);

router.get(
  '/',
  requirePermissions(SystemPermission.USER_READ),
  validateRequest(listUsersQuerySchema),
  asyncHandler(usersController.listUsers)
);

router.post(
  '/invite',
  requirePermissions(SystemPermission.USER_CREATE),
  validateRequest(inviteUserSchema),
  asyncHandler(usersController.inviteUser)
);

router.post(
  '/',
  requirePermissions(SystemPermission.USER_CREATE),
  validateRequest(createUserSchema),
  asyncHandler(usersController.createUser)
);

router.get(
  '/:userId',
  requirePermissions(SystemPermission.USER_READ),
  validateRequest(userIdParamSchema),
  asyncHandler(usersController.getUserById)
);

router.patch(
  '/:userId',
  requirePermissions(SystemPermission.USER_UPDATE),
  validateRequest(updateUserSchema),
  asyncHandler(usersController.updateUser)
);

router.put(
  '/:userId/roles',
  requirePermissions(SystemPermission.USER_UPDATE),
  validateRequest(assignUserRolesSchema),
  asyncHandler(usersController.assignUserRoles)
);

router.delete(
  '/:userId',
  requirePermissions(SystemPermission.USER_DELETE),
  validateRequest(userIdParamSchema),
  asyncHandler(usersController.deleteUser)
);

export const usersRoutes = router;

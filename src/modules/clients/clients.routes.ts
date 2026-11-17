import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { clientsController } from './clients.controller';
import {
  createClientContactSchema,
  createClientSchema,
  getClientByIdSchema,
  listClientsSchema,
  updateClientSchema,
} from './clients.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.CLIENT_READ, SystemPermission.CLIENT_MANAGE),
  validateRequest(listClientsSchema),
  asyncHandler(clientsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.CLIENT_MANAGE),
  validateRequest(createClientSchema),
  asyncHandler(clientsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.CLIENT_READ, SystemPermission.CLIENT_MANAGE),
  validateRequest(getClientByIdSchema),
  asyncHandler(clientsController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.CLIENT_MANAGE),
  validateRequest(updateClientSchema),
  asyncHandler(clientsController.update)
);

router.post(
  '/:id/contacts',
  requirePermissions(SystemPermission.CLIENT_MANAGE),
  validateRequest(createClientContactSchema),
  asyncHandler(clientsController.addContact)
);

export const clientsRoutes = router;

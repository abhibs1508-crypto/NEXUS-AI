import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { requisitionsController } from './requisitions.controller';
import {
  approveRequisitionSchema,
  createRequisitionSchema,
  getRequisitionByIdSchema,
  listRequisitionsSchema,
  updateRequisitionSchema,
} from './requisitions.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.REQUISITION_READ, SystemPermission.REQUISITION_MANAGE),
  validateRequest(listRequisitionsSchema),
  asyncHandler(requisitionsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.REQUISITION_MANAGE),
  validateRequest(createRequisitionSchema),
  asyncHandler(requisitionsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.REQUISITION_READ, SystemPermission.REQUISITION_MANAGE),
  validateRequest(getRequisitionByIdSchema),
  asyncHandler(requisitionsController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.REQUISITION_MANAGE),
  validateRequest(updateRequisitionSchema),
  asyncHandler(requisitionsController.update)
);

router.post(
  '/:id/approve',
  requirePermissions(SystemPermission.REQUISITION_MANAGE),
  validateRequest(approveRequisitionSchema),
  asyncHandler(requisitionsController.approve)
);

export const requisitionsRoutes = router;

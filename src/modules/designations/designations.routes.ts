import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { designationsController } from './designations.controller';
import {
  createDesignationSchema,
  designationIdParamSchema,
  listDesignationsQuerySchema,
  updateDesignationSchema,
} from './designations.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

router.get(
  '/',
  requirePermissions(SystemPermission.DESIGNATION_READ),
  validateRequest(listDesignationsQuerySchema),
  asyncHandler(designationsController.listDesignations)
);

router.post(
  '/',
  requirePermissions(SystemPermission.DESIGNATION_CREATE),
  validateRequest(createDesignationSchema),
  asyncHandler(designationsController.createDesignation)
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.DESIGNATION_READ),
  validateRequest(designationIdParamSchema),
  asyncHandler(designationsController.getDesignationById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.DESIGNATION_UPDATE),
  validateRequest(updateDesignationSchema),
  asyncHandler(designationsController.updateDesignation)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.DESIGNATION_DELETE),
  validateRequest(designationIdParamSchema),
  asyncHandler(designationsController.deleteDesignation)
);

export const designationsRoutes = router;

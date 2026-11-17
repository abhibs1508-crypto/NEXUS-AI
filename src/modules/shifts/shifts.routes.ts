import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import {
  requireAnyPermission,
  requirePermissions,
} from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { shiftsController } from './shifts.controller';
import {
  createShiftSchema,
  listShiftsQuerySchema,
  shiftIdParamSchema,
  updateShiftSchema,
} from './shifts.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

router.get(
  '/utilization-report',
  requireAnyPermission(
    SystemPermission.SHIFT_MANAGE,
    SystemPermission.ATTENDANCE_READ,
    SystemPermission.ATTENDANCE_MANAGE
  ),
  asyncHandler(shiftsController.getShiftUtilizationReport)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.SHIFT_MANAGE,
    SystemPermission.ATTENDANCE_READ,
    SystemPermission.EMPLOYEE_READ
  ),
  validateRequest(listShiftsQuerySchema),
  asyncHandler(shiftsController.listShifts)
);

router.post(
  '/',
  requirePermissions(SystemPermission.SHIFT_MANAGE),
  validateRequest(createShiftSchema),
  asyncHandler(shiftsController.createShift)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.SHIFT_MANAGE,
    SystemPermission.ATTENDANCE_READ,
    SystemPermission.EMPLOYEE_READ
  ),
  validateRequest(shiftIdParamSchema),
  asyncHandler(shiftsController.getShiftById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.SHIFT_MANAGE),
  validateRequest(updateShiftSchema),
  asyncHandler(shiftsController.updateShift)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.SHIFT_MANAGE),
  validateRequest(shiftIdParamSchema),
  asyncHandler(shiftsController.deleteShift)
);

export const shiftsRoutes = router;

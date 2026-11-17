import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { timesheetsController } from './timesheets.controller';
import {
  approveTimesheetSchema,
  createTimesheetSchema,
  getTimesheetByIdSchema,
  listTimesheetsSchema,
  submitTimesheetSchema,
} from './timesheets.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.TIMESHEET_READ, SystemPermission.TIMESHEET_MANAGE),
  validateRequest(listTimesheetsSchema),
  asyncHandler(timesheetsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.TIMESHEET_MANAGE),
  validateRequest(createTimesheetSchema),
  asyncHandler(timesheetsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.TIMESHEET_READ, SystemPermission.TIMESHEET_MANAGE),
  validateRequest(getTimesheetByIdSchema),
  asyncHandler(timesheetsController.getById)
);

router.post(
  '/:id/submit',
  requirePermissions(SystemPermission.TIMESHEET_MANAGE),
  validateRequest(submitTimesheetSchema),
  asyncHandler(timesheetsController.submit)
);

router.post(
  '/:id/approve',
  requirePermissions(SystemPermission.TIMESHEET_MANAGE),
  validateRequest(approveTimesheetSchema),
  asyncHandler(timesheetsController.approve)
);

export const timesheetsRoutes = router;

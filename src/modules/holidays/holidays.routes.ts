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
import { holidaysController } from './holidays.controller';
import {
  createHolidaySchema,
  holidayCalendarQuerySchema,
  holidayIdParamSchema,
  listHolidaysQuerySchema,
  updateHolidaySchema,
} from './holidays.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

router.get(
  '/calendar',
  requireAnyPermission(
    SystemPermission.HOLIDAY_READ,
    SystemPermission.HOLIDAY_MANAGE
  ),
  validateRequest(holidayCalendarQuerySchema),
  asyncHandler(holidaysController.getHolidayCalendar)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.HOLIDAY_READ,
    SystemPermission.HOLIDAY_MANAGE
  ),
  validateRequest(listHolidaysQuerySchema),
  asyncHandler(holidaysController.listHolidays)
);

router.post(
  '/',
  requirePermissions(SystemPermission.HOLIDAY_MANAGE),
  validateRequest(createHolidaySchema),
  asyncHandler(holidaysController.createHoliday)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.HOLIDAY_READ,
    SystemPermission.HOLIDAY_MANAGE
  ),
  validateRequest(holidayIdParamSchema),
  asyncHandler(holidaysController.getHolidayById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.HOLIDAY_MANAGE),
  validateRequest(updateHolidaySchema),
  asyncHandler(holidaysController.updateHoliday)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.HOLIDAY_MANAGE),
  validateRequest(holidayIdParamSchema),
  asyncHandler(holidaysController.deleteHoliday)
);

export const holidaysRoutes = router;

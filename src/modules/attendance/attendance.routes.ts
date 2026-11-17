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
import { attendanceController } from './attendance.controller';
import {
  attendanceTimelineQuerySchema,
  checkInSchema,
  checkOutSchema,
  listAttendanceQuerySchema,
  regularizeAttendanceSchema,
} from './attendance.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

router.post(
  '/check-in',
  requireAnyPermission(
    SystemPermission.ATTENDANCE_CHECKIN,
    SystemPermission.ATTENDANCE_MANAGE
  ),
  validateRequest(checkInSchema),
  asyncHandler(attendanceController.checkIn)
);

router.post(
  '/check-out',
  requireAnyPermission(
    SystemPermission.ATTENDANCE_CHECKIN,
    SystemPermission.ATTENDANCE_MANAGE
  ),
  validateRequest(checkOutSchema),
  asyncHandler(attendanceController.checkOut)
);

router.get(
  '/me',
  requireAnyPermission(
    SystemPermission.ATTENDANCE_READ,
    SystemPermission.ATTENDANCE_CHECKIN
  ),
  validateRequest(listAttendanceQuerySchema),
  asyncHandler(attendanceController.getMyAttendance)
);

router.get(
  '/timeline/:employeeId',
  requireAnyPermission(
    SystemPermission.ATTENDANCE_READ,
    SystemPermission.ATTENDANCE_MANAGE
  ),
  validateRequest(attendanceTimelineQuerySchema),
  asyncHandler(attendanceController.getEmployeeAttendanceTimeline)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.ATTENDANCE_READ,
    SystemPermission.ATTENDANCE_MANAGE
  ),
  validateRequest(listAttendanceQuerySchema),
  asyncHandler(attendanceController.listAttendance)
);

router.patch(
  '/:id/regularize',
  requirePermissions(SystemPermission.ATTENDANCE_MANAGE),
  validateRequest(regularizeAttendanceSchema),
  asyncHandler(attendanceController.regularizeAttendance)
);

export const attendanceRoutes = router;

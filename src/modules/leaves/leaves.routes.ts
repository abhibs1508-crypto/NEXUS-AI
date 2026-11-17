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
import { leavesController } from './leaves.controller';
import {
  allocateLeaveBalanceSchema,
  createLeaveRequestSchema,
  createLeaveTypeSchema,
  leaveBalanceEmployeeParamSchema,
  leaveCalendarQuerySchema,
  leaveRequestIdParamSchema,
  leaveTypeIdParamSchema,
  listLeaveRequestsQuerySchema,
  reviewLeaveRequestSchema,
  updateLeaveTypeSchema,
} from './leaves.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

// Leave Types
router.get(
  '/types',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_MANAGE
  ),
  asyncHandler(leavesController.listLeaveTypes)
);

router.post(
  '/types',
  requirePermissions(SystemPermission.LEAVE_MANAGE),
  validateRequest(createLeaveTypeSchema),
  asyncHandler(leavesController.createLeaveType)
);

router.patch(
  '/types/:id',
  requirePermissions(SystemPermission.LEAVE_MANAGE),
  validateRequest(updateLeaveTypeSchema),
  asyncHandler(leavesController.updateLeaveType)
);

router.delete(
  '/types/:id',
  requirePermissions(SystemPermission.LEAVE_MANAGE),
  validateRequest(leaveTypeIdParamSchema),
  asyncHandler(leavesController.deleteLeaveType)
);

// Leave Balances & Summary
router.post(
  '/balances/allocate',
  requirePermissions(SystemPermission.LEAVE_MANAGE),
  validateRequest(allocateLeaveBalanceSchema),
  asyncHandler(leavesController.allocateLeaveBalance)
);

router.get(
  '/balances/me',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_REQUEST
  ),
  asyncHandler(leavesController.getMyLeaveBalanceSummary)
);

router.get(
  '/balances/:employeeId',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_MANAGE,
    SystemPermission.LEAVE_APPROVE
  ),
  validateRequest(leaveBalanceEmployeeParamSchema),
  asyncHandler(leavesController.getLeaveBalanceSummary)
);

// Leave Calendar & History
router.get(
  '/calendar',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_APPROVE,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(leaveCalendarQuerySchema),
  asyncHandler(leavesController.getLeaveCalendar)
);

router.get(
  '/history/:employeeId',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_APPROVE,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(listLeaveRequestsQuerySchema),
  asyncHandler(leavesController.getEmployeeLeaveHistory)
);

// Leave Requests CRUD & Workflow
router.get(
  '/',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_APPROVE,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(listLeaveRequestsQuerySchema),
  asyncHandler(leavesController.listLeaveRequests)
);

router.post(
  '/',
  requireAnyPermission(
    SystemPermission.LEAVE_REQUEST,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(createLeaveRequestSchema),
  asyncHandler(leavesController.requestLeave)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.LEAVE_READ,
    SystemPermission.LEAVE_APPROVE,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(leaveRequestIdParamSchema),
  asyncHandler(leavesController.getLeaveRequestById)
);

router.patch(
  '/:id/approve',
  requireAnyPermission(
    SystemPermission.LEAVE_APPROVE,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(reviewLeaveRequestSchema),
  asyncHandler(leavesController.approveLeave)
);

router.patch(
  '/:id/reject',
  requireAnyPermission(
    SystemPermission.LEAVE_APPROVE,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(reviewLeaveRequestSchema),
  asyncHandler(leavesController.rejectLeave)
);

router.patch(
  '/:id/cancel',
  requireAnyPermission(
    SystemPermission.LEAVE_REQUEST,
    SystemPermission.LEAVE_MANAGE
  ),
  validateRequest(reviewLeaveRequestSchema),
  asyncHandler(leavesController.cancelLeave)
);

export const leavesRoutes = router;

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { trainingEventsController } from './training-events.controller';
import {
  createTrainingEventSchema,
  getTrainingEventByIdSchema,
  listTrainingEventsSchema,
  recordAttendanceSchema,
  updateTrainingEventSchema,
} from './training-events.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// Calendar View
router.get(
  '/calendar',
  requireAnyPermission(SystemPermission.TRAINING_READ, SystemPermission.TRAINING_MANAGE),
  asyncHandler(trainingEventsController.getCalendar)
);

// List Events
router.get(
  '/',
  requireAnyPermission(SystemPermission.TRAINING_READ, SystemPermission.TRAINING_MANAGE),
  validateRequest(listTrainingEventsSchema),
  asyncHandler(trainingEventsController.list)
);

// Create Event
router.post(
  '/',
  requirePermissions(SystemPermission.TRAINING_MANAGE),
  validateRequest(createTrainingEventSchema),
  asyncHandler(trainingEventsController.create)
);

// Get Event by ID
router.get(
  '/:id',
  requireAnyPermission(SystemPermission.TRAINING_READ, SystemPermission.TRAINING_MANAGE),
  validateRequest(getTrainingEventByIdSchema),
  asyncHandler(trainingEventsController.getById)
);

// Update Event
router.patch(
  '/:id',
  requirePermissions(SystemPermission.TRAINING_MANAGE),
  validateRequest(updateTrainingEventSchema),
  asyncHandler(trainingEventsController.update)
);

// Register for Event
router.post(
  '/:id/register',
  requireAnyPermission(SystemPermission.TRAINING_READ, SystemPermission.TRAINING_MANAGE),
  asyncHandler(trainingEventsController.register)
);

// Record Attendance & Feedback
router.post(
  '/:id/attendance',
  requirePermissions(SystemPermission.TRAINING_MANAGE),
  validateRequest(recordAttendanceSchema),
  asyncHandler(trainingEventsController.recordAttendance)
);

export const trainingEventsRoutes = router;

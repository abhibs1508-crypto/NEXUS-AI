import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { employeeEventsController } from './employee-events.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  employeeEventsController.listEvents
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  employeeEventsController.getEventById
);

router.post(
  '/',
  requirePermissions(SystemPermission.EVENT_MANAGE),
  employeeEventsController.createEvent
);

router.post(
  '/:id/register',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  employeeEventsController.register
);

router.post(
  '/:id/attendance',
  requirePermissions(SystemPermission.EVENT_MANAGE),
  employeeEventsController.markAttendance
);

router.post(
  '/:id/feedback',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  employeeEventsController.submitFeedback
);

export { router as employeeEventsRoutes };

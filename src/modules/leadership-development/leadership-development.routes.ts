import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { leadershipDevelopmentController } from './leadership-development.controller';
import {
  createLeadershipProgramSchema,
  createOrUpdateLeadershipProfileSchema,
  enrollLeadershipParticipantSchema,
  evaluateLeadershipReadinessSchema,
  getLeadershipProfileSchema,
} from './leadership-development.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// Programs
router.get(
  '/programs',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEADERSHIP_MANAGE),
  asyncHandler(leadershipDevelopmentController.getPrograms)
);

router.post(
  '/programs',
  requirePermissions(SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(createLeadershipProgramSchema),
  asyncHandler(leadershipDevelopmentController.createProgram)
);

router.post(
  '/programs/:id/enroll',
  requirePermissions(SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(enrollLeadershipParticipantSchema),
  asyncHandler(leadershipDevelopmentController.enrollParticipant)
);

// Profiles
router.get(
  '/profiles',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEADERSHIP_MANAGE),
  asyncHandler(leadershipDevelopmentController.listProfiles)
);

router.post(
  '/profiles',
  requirePermissions(SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(createOrUpdateLeadershipProfileSchema),
  asyncHandler(leadershipDevelopmentController.saveProfile)
);

router.get(
  '/profiles/:employeeId',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(getLeadershipProfileSchema),
  asyncHandler(leadershipDevelopmentController.getProfile)
);

router.post(
  '/profiles/:employeeId/readiness',
  requirePermissions(SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(evaluateLeadershipReadinessSchema),
  asyncHandler(leadershipDevelopmentController.evaluateReadiness)
);

router.post(
  '/evaluate/:employeeId',
  requirePermissions(SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(evaluateLeadershipReadinessSchema),
  asyncHandler(leadershipDevelopmentController.evaluateReadiness)
);

export const leadershipDevelopmentRoutes = router;

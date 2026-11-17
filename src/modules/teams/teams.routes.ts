import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { teamsController } from './teams.controller';
import {
  createTeamSchema,
  listTeamsQuerySchema,
  teamIdParamSchema,
  updateTeamSchema,
} from './teams.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

router.get(
  '/',
  requirePermissions(SystemPermission.TEAM_READ),
  validateRequest(listTeamsQuerySchema),
  asyncHandler(teamsController.listTeams)
);

router.post(
  '/',
  requirePermissions(SystemPermission.TEAM_CREATE),
  validateRequest(createTeamSchema),
  asyncHandler(teamsController.createTeam)
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.TEAM_READ),
  validateRequest(teamIdParamSchema),
  asyncHandler(teamsController.getTeamById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.TEAM_UPDATE),
  validateRequest(updateTeamSchema),
  asyncHandler(teamsController.updateTeam)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.TEAM_DELETE),
  validateRequest(teamIdParamSchema),
  asyncHandler(teamsController.deleteTeam)
);

export const teamsRoutes = router;

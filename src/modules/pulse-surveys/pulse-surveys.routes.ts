import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { pulseSurveysController } from './pulse-surveys.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/campaigns',
  requirePermissions(SystemPermission.SURVEY_READ),
  pulseSurveysController.listCampaigns
);

router.get(
  '/campaigns/:id',
  requirePermissions(SystemPermission.SURVEY_READ),
  pulseSurveysController.getCampaignById
);

router.post(
  '/campaigns',
  requirePermissions(SystemPermission.SURVEY_MANAGE),
  pulseSurveysController.createCampaign
);

router.post(
  '/campaigns/:id/responses',
  requirePermissions(SystemPermission.SURVEY_READ),
  pulseSurveysController.submitResponse
);

router.get(
  '/campaigns/:id/analytics',
  requirePermissions(SystemPermission.SURVEY_MANAGE),
  pulseSurveysController.getAnalytics
);

export { router as pulseSurveysRoutes };

import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { employeeSurveysController } from './employee-surveys.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/',
  requirePermissions(SystemPermission.SURVEY_READ),
  employeeSurveysController.listSurveys
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.SURVEY_READ),
  employeeSurveysController.getSurveyById
);

router.post(
  '/',
  requirePermissions(SystemPermission.SURVEY_MANAGE),
  employeeSurveysController.createSurvey
);

router.post(
  '/:id/responses',
  requirePermissions(SystemPermission.SURVEY_READ),
  employeeSurveysController.submitResponse
);

router.get(
  '/:id/analytics',
  requirePermissions(SystemPermission.SURVEY_MANAGE),
  employeeSurveysController.getAnalytics
);

export { router as employeeSurveysRoutes };

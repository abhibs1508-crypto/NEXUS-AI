import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { learningAnalyticsController } from './learning-analytics.controller';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// Executive Summary Dashboard
router.get(
  '/summary',
  requireAnyPermission(SystemPermission.ANALYTICS_READ, SystemPermission.LEARNING_READ),
  asyncHandler(learningAnalyticsController.getSummary)
);

// Regulatory Compliance Audit Report
router.get(
  '/compliance-audit',
  requireAnyPermission(SystemPermission.ANALYTICS_READ, SystemPermission.LEARNING_MANAGE),
  asyncHandler(learningAnalyticsController.getComplianceAudit)
);

// Departmental Learning Indices & Metrics
router.get(
  '/departments',
  requireAnyPermission(SystemPermission.ANALYTICS_READ, SystemPermission.LEARNING_READ),
  asyncHandler(learningAnalyticsController.getDepartmentBreakdown)
);

export const learningAnalyticsRoutes = router;

import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { enforceTenantIsolation } from '../../../middleware/tenant.middleware';
import { requireFeature } from '../../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../../middleware/rbac.middleware';
import { validateRequest } from '../../../validation/validate.middleware';
import { FeatureFlagKey } from '../../features/features.constants';
import { SystemPermission } from '../../../core/rbac/rbac.constants';
import { asyncHandler } from '../../../core/utils/async-handler';
import { AttritionIntelligenceController } from './attrition-intelligence.controller';
import {
  attritionAssessRequestSchema,
  retentionPlanRequestSchema,
  departmentRiskRequestSchema,
  retentionInterventionRequestSchema,
  attritionFeedbackRequestSchema,
} from './attrition-intelligence.validation';

export const attritionIntelligenceRouter = Router();
const controller = new AttritionIntelligenceController();

// Global guards: Authentication, Tenant Isolation, and Dual Feature Flags
attritionIntelligenceRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)
);

// 1. Multi-Module Attrition Risk Assessment
attritionIntelligenceRouter.post(
  '/assess',
  requirePermissions(SystemPermission.AI_ATTRITION_ASSESS),
  validateRequest(attritionAssessRequestSchema),
  asyncHandler(controller.assessAttritionRisk)
);

// 2. Latest Attrition Assessment by Employee
attritionIntelligenceRouter.get(
  '/employee/:id',
  requirePermissions(SystemPermission.AI_ATTRITION_READ),
  asyncHandler(controller.getLatestEmployeeAssessment)
);

// 3. Proactive Retention Plan Generator
attritionIntelligenceRouter.post(
  '/retention-plan',
  requirePermissions(SystemPermission.AI_ATTRITION_ASSESS),
  validateRequest(retentionPlanRequestSchema),
  asyncHandler(controller.generateRetentionPlan)
);

// 4. Department-Wide Attrition Risk Analytics
attritionIntelligenceRouter.post(
  '/department-risk',
  requirePermissions(SystemPermission.AI_ATTRITION_ANALYTICS),
  validateRequest(departmentRiskRequestSchema),
  asyncHandler(controller.evaluateDepartmentRisk)
);

// 5. Create Retention Intervention
attritionIntelligenceRouter.post(
  '/interventions',
  requirePermissions(SystemPermission.AI_ATTRITION_MANAGE),
  validateRequest(retentionInterventionRequestSchema),
  asyncHandler(controller.createRetentionIntervention)
);

// 6. Attrition Assessment History
attritionIntelligenceRouter.get(
  '/history',
  requirePermissions(SystemPermission.AI_ATTRITION_READ),
  asyncHandler(controller.getAssessmentHistory)
);

// 7. Assessment Feedback Submission
attritionIntelligenceRouter.post(
  '/feedback',
  requirePermissions(SystemPermission.AI_ATTRITION_READ),
  validateRequest(attritionFeedbackRequestSchema),
  asyncHandler(controller.submitFeedback)
);

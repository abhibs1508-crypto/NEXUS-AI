import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { documentsController } from './documents.controller';
import {
  addCommentSchema,
  applyLegalHoldSchema,
  createCategorySchema,
  createDocumentSchema,
  createExpiryRuleSchema,
  createFolderSchema,
  createRetentionPolicySchema,
  createVersionSchema,
  filterQuerySchema,
  reviewApprovalSchema,
  rollbackVersionSchema,
  shareDocumentSchema,
  signDocumentSchema,
  submitApprovalSchema,
  updateDocumentSchema,
} from './documents.validation';

export const documentsRouter = Router();

// All document endpoints require Authentication, Tenant Isolation, and Dual Feature Flags
documentsRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.DOCUMENT_MANAGEMENT)
);

// ==========================================
// SIGNATURE VERIFICATION
// ==========================================
documentsRouter.get(
  '/signatures/verify/:hash',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.verifySignature)
);

// ==========================================
// SEARCH & ANALYTICS
// ==========================================
documentsRouter.get(
  '/search',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  validateRequest(filterQuerySchema),
  asyncHandler(documentsController.searchDocuments)
);

documentsRouter.get(
  '/analytics',
  requirePermissions(SystemPermission.DOCUMENT_ANALYTICS_READ),
  asyncHandler(documentsController.getAnalyticsSummary)
);

// ==========================================
// CATEGORIES & FOLDERS
// ==========================================
documentsRouter.post(
  '/categories',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(createCategorySchema),
  asyncHandler(documentsController.createCategory)
);

documentsRouter.get(
  '/categories',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.getCategories)
);

documentsRouter.post(
  '/folders',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(createFolderSchema),
  asyncHandler(documentsController.createFolder)
);

documentsRouter.get(
  '/folders',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.getFolders)
);

// ==========================================
// RETENTION & EXPIRY
// ==========================================
documentsRouter.post(
  '/retention/policies',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(createRetentionPolicySchema),
  asyncHandler(documentsController.createRetentionPolicy)
);

documentsRouter.get(
  '/retention/policies',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.getRetentionPolicies)
);

documentsRouter.post(
  '/expiry/rules',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(createExpiryRuleSchema),
  asyncHandler(documentsController.createExpiryRule)
);

documentsRouter.get(
  '/expiry/alerts',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.getExpiringDocuments)
);

// ==========================================
// CORE DOCUMENTS CRUD
// ==========================================
documentsRouter.post(
  '/',
  requirePermissions(SystemPermission.DOCUMENT_WRITE),
  validateRequest(createDocumentSchema),
  asyncHandler(documentsController.createDocument)
);

documentsRouter.get(
  '/',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  validateRequest(filterQuerySchema),
  asyncHandler(documentsController.listDocuments)
);

documentsRouter.get(
  '/:id',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.getDocumentById)
);

documentsRouter.patch(
  '/:id',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(updateDocumentSchema),
  asyncHandler(documentsController.updateDocument)
);

documentsRouter.delete(
  '/:id',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  asyncHandler(documentsController.deleteDocument)
);

// ==========================================
// VERSION CONTROL
// ==========================================
documentsRouter.post(
  '/:id/versions',
  requirePermissions(SystemPermission.DOCUMENT_WRITE),
  validateRequest(createVersionSchema),
  asyncHandler(documentsController.createVersion)
);

documentsRouter.get(
  '/:id/versions',
  requirePermissions(SystemPermission.DOCUMENT_READ),
  asyncHandler(documentsController.getVersions)
);

documentsRouter.post(
  '/:id/versions/rollback',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(rollbackVersionSchema),
  asyncHandler(documentsController.rollbackVersion)
);

// ==========================================
// APPROVAL WORKFLOW
// ==========================================
documentsRouter.post(
  '/:id/approvals/submit',
  requirePermissions(SystemPermission.DOCUMENT_WRITE),
  validateRequest(submitApprovalSchema),
  asyncHandler(documentsController.submitForApproval)
);

documentsRouter.post(
  '/:id/approvals/:approvalId/review',
  requirePermissions(SystemPermission.DOCUMENT_APPROVE),
  validateRequest(reviewApprovalSchema),
  asyncHandler(documentsController.reviewApproval)
);

// ==========================================
// DIGITAL SIGNATURES
// ==========================================
documentsRouter.post(
  '/:id/signatures',
  requirePermissions(SystemPermission.DOCUMENT_SIGN),
  validateRequest(signDocumentSchema),
  asyncHandler(documentsController.signDocument)
);

// ==========================================
// RETENTION ACTIONS (LEGAL HOLD)
// ==========================================
documentsRouter.patch(
  '/:id/retention/legal-hold',
  requirePermissions(SystemPermission.DOCUMENT_MANAGE),
  validateRequest(applyLegalHoldSchema),
  asyncHandler(documentsController.applyLegalHold)
);

// ==========================================
// COMMENTS & SHARES
// ==========================================
documentsRouter.post(
  '/:id/comments',
  requirePermissions(SystemPermission.DOCUMENT_WRITE),
  validateRequest(addCommentSchema),
  asyncHandler(documentsController.addComment)
);

documentsRouter.post(
  '/:id/shares',
  requirePermissions(SystemPermission.DOCUMENT_WRITE),
  validateRequest(shareDocumentSchema),
  asyncHandler(documentsController.shareDocument)
);

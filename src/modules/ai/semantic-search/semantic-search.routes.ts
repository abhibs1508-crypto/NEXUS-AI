import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { enforceTenantIsolation } from '../../../middleware/tenant.middleware';
import { requireFeature } from '../../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../../middleware/rbac.middleware';
import { validateRequest } from '../../../validation/validate.middleware';
import { FeatureFlagKey } from '../../features/features.constants';
import { SystemPermission } from '../../../core/rbac/rbac.constants';
import { asyncHandler } from '../../../core/utils/async-handler';
import { SemanticSearchController } from './semantic-search.controller';
import {
  searchRequestSchema,
  ingestDocRequestSchema,
  reindexRequestSchema,
} from './semantic-search.validation';

export const semanticSearchRouter = Router();
const controller = new SemanticSearchController();

// Global guards: Authentication, Tenant Isolation, and Dual Feature Flags
semanticSearchRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)
);

// 1. Semantic Search
semanticSearchRouter.post(
  '/search',
  requirePermissions(SystemPermission.AI_SEARCH),
  validateRequest(searchRequestSchema),
  asyncHandler(controller.search)
);

// 2. Search History
semanticSearchRouter.get(
  '/search/history',
  requirePermissions(SystemPermission.AI_READ),
  asyncHandler(controller.getSearchHistory)
);

// 3. Knowledge Sources
semanticSearchRouter.get(
  '/search/sources',
  requirePermissions(SystemPermission.AI_READ),
  asyncHandler(controller.getSources)
);

// 4. Ingest DMS Document
semanticSearchRouter.post(
  '/ingest/document/:id',
  requirePermissions(SystemPermission.AI_INGEST),
  validateRequest(ingestDocRequestSchema),
  asyncHandler(controller.ingestDocument)
);

// 5. Reindex Collection
semanticSearchRouter.post(
  '/ingest/reindex',
  requirePermissions(SystemPermission.AI_MANAGE),
  validateRequest(reindexRequestSchema),
  asyncHandler(controller.reindexCollection)
);

// 6. List Vector Collections
semanticSearchRouter.get(
  '/collections',
  requirePermissions(SystemPermission.AI_READ),
  asyncHandler(controller.listCollections)
);

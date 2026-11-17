import { z } from 'zod';
import {
  DocumentAccessLevel,
  DocumentApprovalStatus,
  DocumentClassification,
  DocumentFileType,
  DocumentType,
  RetentionAction,
} from '@prisma/client';

export const createDocumentSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(255),
    documentType: z.nativeEnum(DocumentType),
    classification: z.nativeEnum(DocumentClassification).optional(),
    categoryId: z.string().uuid().optional(),
    folderId: z.string().uuid().optional(),
    fileType: z.nativeEnum(DocumentFileType),
    fileUrl: z.string().url().max(500),
    fileSize: z.number().int().nonnegative(),
    checksumSha256: z.string().max(64).optional(),
    mimeType: z.string().max(100).optional(),
    employeeId: z.string().uuid().optional(),
    candidateId: z.string().uuid().optional(),
    expiryDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
    retentionYears: z.number().int().min(1).max(50).optional(),
    description: z.string().optional(),
    tags: z.array(z.string().min(1).max(100)).optional(),
    metadata: z.record(z.string()).optional(),
  }),
});

export const updateDocumentSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(255).optional(),
    classification: z.nativeEnum(DocumentClassification).optional(),
    categoryId: z.string().uuid().optional(),
    folderId: z.string().uuid().optional(),
    description: z.string().optional(),
    expiryDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
    tags: z.array(z.string().min(1).max(100)).optional(),
    metadata: z.record(z.string()).optional(),
  }),
});

export const createVersionSchema = z.object({
  body: z.object({
    isMajor: z.boolean().optional(),
    fileUrl: z.string().url().max(500),
    fileSize: z.number().int().nonnegative(),
    checksumSha256: z.string().max(64).optional(),
    changeSummary: z.string().max(500).optional(),
  }),
});

export const rollbackVersionSchema = z.object({
  body: z.object({
    targetVersion: z.string().min(1).max(20),
    reason: z.string().max(500).optional(),
  }),
});

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    code: z.string().min(2).max(50),
    description: z.string().max(500).optional(),
    icon: z.string().max(100).optional(),
  }),
});

export const createFolderSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(150),
    parentFolderId: z.string().uuid().optional(),
    color: z.string().max(20).optional(),
  }),
});

export const createTagSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    color: z.string().max(20).optional(),
  }),
});

export const submitApprovalSchema = z.object({
  body: z.object({
    approverId: z.string().uuid(),
    approverRole: z.string().max(50).optional(),
    comments: z.string().optional(),
    dueDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
  }),
});

export const reviewApprovalSchema = z.object({
  body: z.object({
    action: z.enum(['APPROVED', 'REJECTED']),
    comments: z.string().optional(),
  }),
});

export const signDocumentSchema = z.object({
  body: z
    .object({
      signatureHash: z.string().max(128).optional(),
      ipAddress: z.string().max(64).optional(),
      userAgent: z.string().max(255).optional(),
    })
    .optional(),
});

export const createRetentionPolicySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    documentType: z.nativeEnum(DocumentType),
    retentionYears: z.number().int().min(1).max(50),
    actionOnExpiry: z.nativeEnum(RetentionAction).optional(),
    legalHoldNotice: z.string().max(255).optional(),
  }),
});

export const applyLegalHoldSchema = z.object({
  body: z.object({
    isLegalHold: z.boolean(),
    reason: z.string().min(3),
  }),
});

export const createExpiryRuleSchema = z.object({
  body: z.object({
    documentType: z.nativeEnum(DocumentType),
    ruleName: z.string().min(2).max(150),
    alertDays: z.array(z.number().int().positive()).min(1),
    escalationEmail: z.string().email().optional(),
  }),
});

export const shareDocumentSchema = z.object({
  body: z.object({
    sharedWithEmail: z.string().email().max(150),
    accessLevel: z.nativeEnum(DocumentAccessLevel).optional(),
    expiresInDays: z.number().int().min(1).max(365).optional(),
    password: z.string().min(4).max(50).optional(),
  }),
});

export const addCommentSchema = z.object({
  body: z.object({
    commentText: z.string().min(1),
  }),
});

export const filterQuerySchema = z.object({
  query: z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      query: z.string().optional(),
      documentType: z.nativeEnum(DocumentType).optional(),
      classification: z.nativeEnum(DocumentClassification).optional(),
      status: z.nativeEnum(DocumentApprovalStatus).optional(),
      categoryId: z.string().uuid().optional(),
      folderId: z.string().uuid().optional(),
      employeeId: z.string().uuid().optional(),
      candidateId: z.string().uuid().optional(),
      ownerId: z.string().uuid().optional(),
      tags: z.union([z.string(), z.array(z.string())]).optional(),
      isLegalHold: z.coerce.boolean().optional(),
      isArchived: z.coerce.boolean().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    })
    .optional(),
});

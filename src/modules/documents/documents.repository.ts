import {
  Document,
  DocumentAccessLevel,
  DocumentApproval,
  DocumentApprovalStatus,
  DocumentCategory,
  DocumentComment,
  DocumentExpiryRule,
  DocumentFolder,
  DocumentRetentionEvent,
  DocumentRetentionPolicy,
  DocumentReviewHistory,
  DocumentShare,
  DocumentSignature,
  DocumentType,
  DocumentVersion,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateDocumentCategoryDto,
  CreateDocumentDto,
  CreateDocumentFolderDto,
  CreateExpiryRuleDto,
  CreateRetentionPolicyDto,
  DocumentFilterQuery,
  DocumentWithDetails,
  UpdateDocumentDto,
} from './documents.types';

export class DocumentsRepository {
  public async createDocument(
    organizationId: string,
    documentNumber: string,
    ownerId: string,
    data: CreateDocumentDto,
    retentionUntil?: Date | null
  ): Promise<Document> {
    return prisma.document.create({
      data: {
        organizationId,
        documentNumber,
        ownerId,
        title: data.title,
        documentType: data.documentType,
        classification: data.classification || 'INTERNAL',
        categoryId: data.categoryId || null,
        folderId: data.folderId || null,
        fileType: data.fileType,
        fileUrl: data.fileUrl,
        fileSize: data.fileSize,
        checksumSha256: data.checksumSha256 || null,
        mimeType: data.mimeType || null,
        employeeId: data.employeeId || null,
        candidateId: data.candidateId || null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        retentionUntil: retentionUntil || null,
        description: data.description || null,
        currentVersionNumber: '1.0',
        status: 'DRAFT',
      },
    });
  }

  public async findDocumentById(organizationId: string, id: string): Promise<DocumentWithDetails | null> {
    return prisma.document.findFirst({
      where: { id, organizationId },
      include: {
        category: true,
        folder: true,
        versions: { orderBy: { createdAt: 'desc' } },
        tagMappings: { include: { tag: true } },
        metadataItems: true,
        approvals: { orderBy: { workflowStep: 'asc' } },
        signatures: true,
        comments: { orderBy: { createdAt: 'desc' } },
        shares: true,
        permissions: true,
      },
    });
  }

  public async findDocumentByNumber(organizationId: string, documentNumber: string): Promise<Document | null> {
    return prisma.document.findFirst({
      where: { organizationId, documentNumber },
    });
  }

  public async listDocuments(
    organizationId: string,
    filters: DocumentFilterQuery
  ): Promise<{ documents: DocumentWithDetails[]; total: number }> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.DocumentWhereInput = {
      organizationId,
      ...(filters.documentType && { documentType: filters.documentType }),
      ...(filters.classification && { classification: filters.classification }),
      ...(filters.status && { status: filters.status }),
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.folderId && { folderId: filters.folderId }),
      ...(filters.employeeId && { employeeId: filters.employeeId }),
      ...(filters.candidateId && { candidateId: filters.candidateId }),
      ...(filters.ownerId && { ownerId: filters.ownerId }),
      ...(filters.isLegalHold !== undefined && { isLegalHold: filters.isLegalHold }),
      ...(filters.isArchived !== undefined && { isArchived: filters.isArchived }),
      ...(filters.startDate && { createdAt: { gte: new Date(filters.startDate) } }),
      ...(filters.endDate && { createdAt: { lte: new Date(filters.endDate) } }),
      ...(filters.query && {
        OR: [
          { title: { contains: filters.query } },
          { documentNumber: { contains: filters.query } },
          { description: { contains: filters.query } },
        ],
      }),
    };

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          folder: true,
          tagMappings: { include: { tag: true } },
          metadataItems: true,
          approvals: true,
          signatures: true,
        },
      }),
      prisma.document.count({ where }),
    ]);

    return { documents: documents as DocumentWithDetails[], total };
  }

  public async updateDocument(
    _organizationId: string,
    id: string,
    data: UpdateDocumentDto & {
      currentVersionNumber?: string;
      status?: DocumentApprovalStatus;
      fileUrl?: string;
      fileSize?: number;
      checksumSha256?: string;
      isLegalHold?: boolean;
      isArchived?: boolean;
      isPurged?: boolean;
      retentionUntil?: Date | null;
    }
  ): Promise<Document> {
    return prisma.document.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.classification && { classification: data.classification }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.folderId !== undefined && { folderId: data.folderId }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.expiryDate !== undefined && {
          expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        }),
        ...(data.currentVersionNumber && { currentVersionNumber: data.currentVersionNumber }),
        ...(data.status && { status: data.status }),
        ...(data.fileUrl && { fileUrl: data.fileUrl }),
        ...(data.fileSize !== undefined && { fileSize: data.fileSize }),
        ...(data.checksumSha256 !== undefined && { checksumSha256: data.checksumSha256 }),
        ...(data.isLegalHold !== undefined && { isLegalHold: data.isLegalHold }),
        ...(data.isArchived !== undefined && { isArchived: data.isArchived }),
        ...(data.isPurged !== undefined && { isPurged: data.isPurged }),
        ...(data.retentionUntil !== undefined && { retentionUntil: data.retentionUntil }),
      },
    });
  }

  public async deleteDocument(id: string): Promise<Document> {
    return prisma.document.delete({ where: { id } });
  }

  // Versions
  public async createVersion(
    documentId: string,
    versionNumber: string,
    createdById: string,
    data: {
      isMajor?: boolean;
      fileUrl: string;
      fileSize: number;
      checksumSha256?: string;
      changeSummary?: string;
      diffSummary?: Prisma.InputJsonValue;
    }
  ): Promise<DocumentVersion> {
    return prisma.documentVersion.create({
      data: {
        documentId,
        versionNumber,
        createdById,
        isMajor: data.isMajor || false,
        fileUrl: data.fileUrl,
        fileSize: data.fileSize,
        checksumSha256: data.checksumSha256 || null,
        changeSummary: data.changeSummary || null,
        diffSummary: data.diffSummary,
      },
    });
  }

  public async findVersions(documentId: string): Promise<DocumentVersion[]> {
    return prisma.documentVersion.findMany({
      where: { documentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async findVersionByNumber(documentId: string, versionNumber: string): Promise<DocumentVersion | null> {
    return prisma.documentVersion.findUnique({
      where: {
        documentId_versionNumber: {
          documentId,
          versionNumber,
        },
      },
    });
  }

  // Categories & Folders
  public async createCategory(organizationId: string, data: CreateDocumentCategoryDto): Promise<DocumentCategory> {
    return prisma.documentCategory.create({
      data: {
        organizationId,
        name: data.name,
        code: data.code,
        description: data.description || null,
        icon: data.icon || null,
      },
    });
  }

  public async findCategories(organizationId: string): Promise<DocumentCategory[]> {
    return prisma.documentCategory.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
  }

  public async findCategoryById(organizationId: string, id: string): Promise<DocumentCategory | null> {
    return prisma.documentCategory.findFirst({
      where: { id, organizationId },
    });
  }

  public async createFolder(
    organizationId: string,
    createdById: string,
    data: CreateDocumentFolderDto,
    path: string
  ): Promise<DocumentFolder> {
    return prisma.documentFolder.create({
      data: {
        organizationId,
        createdById,
        name: data.name,
        parentFolderId: data.parentFolderId || null,
        color: data.color || null,
        path,
      },
    });
  }

  public async findFolders(organizationId: string): Promise<DocumentFolder[]> {
    return prisma.documentFolder.findMany({
      where: { organizationId },
      orderBy: { path: 'asc' },
    });
  }

  public async findFolderById(organizationId: string, id: string): Promise<DocumentFolder | null> {
    return prisma.documentFolder.findFirst({
      where: { id, organizationId },
    });
  }

  // Tags & Metadata
  public async syncTags(organizationId: string, documentId: string, tagNames: string[]): Promise<void> {
    if (!tagNames || tagNames.length === 0) return;

    for (const name of tagNames) {
      const tag = await prisma.documentTag.upsert({
        where: {
          organizationId_name: {
            organizationId,
            name: name.trim(),
          },
        },
        update: {},
        create: {
          organizationId,
          name: name.trim(),
        },
      });

      await prisma.documentTagMapping.upsert({
        where: {
          documentId_tagId: {
            documentId,
            tagId: tag.id,
          },
        },
        update: {},
        create: {
          documentId,
          tagId: tag.id,
        },
      });
    }
  }

  public async syncMetadata(documentId: string, metadata: Record<string, string>): Promise<void> {
    if (!metadata) return;

    for (const [metaKey, metaValue] of Object.entries(metadata)) {
      await prisma.documentMetadata.upsert({
        where: {
          documentId_metaKey: {
            documentId,
            metaKey,
          },
        },
        update: { metaValue: String(metaValue) },
        create: {
          documentId,
          metaKey,
          metaValue: String(metaValue),
        },
      });
    }
  }

  // Approvals & History
  public async createApproval(
    documentId: string,
    data: {
      workflowStep: number;
      approverId: string;
      approverRole?: string;
      dueDate?: Date;
    }
  ): Promise<DocumentApproval> {
    return prisma.documentApproval.create({
      data: {
        documentId,
        workflowStep: data.workflowStep,
        approverId: data.approverId,
        approverRole: data.approverRole || null,
        status: 'PENDING_APPROVAL',
        dueDate: data.dueDate || null,
      },
    });
  }

  public async updateApproval(
    id: string,
    data: {
      status: DocumentApprovalStatus;
      comments?: string;
      decisionDate?: Date;
    }
  ): Promise<DocumentApproval> {
    return prisma.documentApproval.update({
      where: { id },
      data: {
        status: data.status,
        comments: data.comments || null,
        decisionDate: data.decisionDate || new Date(),
      },
    });
  }

  public async recordReviewHistory(
    documentId: string,
    reviewerId: string,
    action: string,
    comments?: string,
    versionNumber?: string
  ): Promise<DocumentReviewHistory> {
    return prisma.documentReviewHistory.create({
      data: {
        documentId,
        reviewerId,
        action,
        comments: comments || null,
        versionNumber: versionNumber || null,
      },
    });
  }

  // Digital Signatures
  public async createSignature(
    documentId: string,
    data: {
      signerId: string;
      signerEmail: string;
      signerName: string;
      signatureHash: string;
      certificateHash: string;
      ipAddress?: string;
      userAgent?: string;
      auditTrailJson?: Prisma.InputJsonValue;
    }
  ): Promise<DocumentSignature> {
    return prisma.documentSignature.create({
      data: {
        documentId,
        signerId: data.signerId,
        signerEmail: data.signerEmail,
        signerName: data.signerName,
        signatureHash: data.signatureHash,
        certificateHash: data.certificateHash,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
        status: 'SIGNED',
        signedAt: new Date(),
        verificationStatus: 'VERIFIED',
        auditTrailJson: data.auditTrailJson,
      },
    });
  }

  public async findSignatureByHash(
    signatureHash: string
  ): Promise<(DocumentSignature & { document: Document }) | null> {
    return prisma.documentSignature.findFirst({
      where: { signatureHash },
      include: { document: true },
    });
  }

  // Retention Policies & Events
  public async createRetentionPolicy(
    organizationId: string,
    data: CreateRetentionPolicyDto
  ): Promise<DocumentRetentionPolicy> {
    return prisma.documentRetentionPolicy.create({
      data: {
        organizationId,
        name: data.name,
        documentType: data.documentType,
        retentionYears: data.retentionYears,
        actionOnExpiry: data.actionOnExpiry || 'AUTO_ARCHIVE',
        legalHoldNotice: data.legalHoldNotice || null,
      },
    });
  }

  public async findRetentionPolicies(organizationId: string): Promise<DocumentRetentionPolicy[]> {
    return prisma.documentRetentionPolicy.findMany({
      where: { organizationId, isActive: true },
    });
  }

  public async findRetentionPolicyByType(
    organizationId: string,
    documentType: DocumentType
  ): Promise<DocumentRetentionPolicy | null> {
    return prisma.documentRetentionPolicy.findFirst({
      where: { organizationId, documentType, isActive: true },
    });
  }

  public async recordRetentionEvent(
    documentId: string,
    performedById: string,
    eventType: string,
    reason?: string,
    policyId?: string
  ): Promise<DocumentRetentionEvent> {
    return prisma.documentRetentionEvent.create({
      data: {
        documentId,
        performedById,
        eventType,
        reason: reason || null,
        policyId: policyId || null,
      },
    });
  }

  // Expiry Rules
  public async createExpiryRule(organizationId: string, data: CreateExpiryRuleDto): Promise<DocumentExpiryRule> {
    return prisma.documentExpiryRule.create({
      data: {
        organizationId,
        ruleName: data.ruleName,
        documentType: data.documentType,
        alertDays: data.alertDays,
        escalationEmail: data.escalationEmail || null,
      },
    });
  }

  public async findExpiryRules(organizationId: string): Promise<DocumentExpiryRule[]> {
    return prisma.documentExpiryRule.findMany({
      where: { organizationId, isActive: true },
    });
  }

  // Shares & Comments
  public async createShare(
    documentId: string,
    createdById: string,
    shareToken: string,
    data: {
      sharedWithEmail: string;
      accessLevel?: DocumentAccessLevel;
      expiresAt?: Date;
      passwordHash?: string;
    }
  ): Promise<DocumentShare> {
    return prisma.documentShare.create({
      data: {
        documentId,
        createdById,
        shareToken,
        sharedWithEmail: data.sharedWithEmail,
        accessLevel: data.accessLevel || 'VIEW',
        expiresAt: data.expiresAt || null,
        passwordHash: data.passwordHash || null,
      },
    });
  }

  public async findShareByToken(shareToken: string): Promise<DocumentShare | null> {
    return prisma.documentShare.findUnique({
      where: { shareToken },
      include: { document: true },
    });
  }

  public async addComment(
    documentId: string,
    authorId: string,
    commentText: string,
    versionNumber?: string
  ): Promise<DocumentComment> {
    return prisma.documentComment.create({
      data: {
        documentId,
        authorId,
        commentText,
        versionNumber: versionNumber || null,
      },
    });
  }

  public async recordAccessLog(
    documentId: string,
    action: string,
    userId?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await prisma.documentAccessLog.create({
      data: {
        documentId,
        action,
        userId: userId || null,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    });
  }

  public async recordAuditEvent(
    documentId: string,
    eventType: string,
    actorId: string,
    detailsJson?: Prisma.InputJsonValue
  ): Promise<void> {
    await prisma.documentAuditEvent.create({
      data: {
        documentId,
        eventType,
        actorId,
        detailsJson,
      },
    });
  }

  // Search Index
  public async saveSearchIndex(
    documentId: string,
    organizationId: string,
    searchVector: string,
    keywords: string[]
  ): Promise<void> {
    await prisma.documentSearchIndex.upsert({
      where: { documentId },
      update: {
        searchVector,
        keywords,
        indexedAt: new Date(),
      },
      create: {
        documentId,
        organizationId,
        searchVector,
        keywords,
      },
    });
  }
}

export const documentsRepository = new DocumentsRepository();

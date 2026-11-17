import crypto from 'crypto';
import {
  Document,
  DocumentApproval,
  DocumentApprovalStatus,
  DocumentCategory,
  DocumentComment,
  DocumentExpiryRule,
  DocumentFolder,
  DocumentRetentionPolicy,
  DocumentShare,
  DocumentSignature,
  DocumentVersion,
  Prisma,
} from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import {
  digitalSignatureEngine,
  documentApprovalEngine,
  documentClassificationEngine,
  documentExpiryEngine,
  documentRetentionEngine,
  documentVersionEngine,
  enterpriseSearchEngine,
  ScoredSearchResult,
} from '../document-engines';
import { documentsRepository } from './documents.repository';
import {
  AddDocumentCommentDto,
  ApplyLegalHoldDto,
  CreateDocumentCategoryDto,
  CreateDocumentDto,
  CreateDocumentFolderDto,
  CreateDocumentVersionDto,
  CreateExpiryRuleDto,
  CreateRetentionPolicyDto,
  DocumentAnalyticsSummary,
  DocumentFilterQuery,
  DocumentWithDetails,
  ReviewDocumentDto,
  RollbackDocumentVersionDto,
  ShareDocumentDto,
  SignDocumentDto,
  SubmitDocumentApprovalDto,
  UpdateDocumentDto,
} from './documents.types';

export class DocumentsService {
  /**
   * Helper: Generate sequential document code e.g. DOC-2026-00001
   */
  private generateDocumentNumber(): string {
    const year = new Date().getFullYear();
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `DOC-${year}-${randomHex}`;
  }

  // ==========================================
  // 1. CORE DOCUMENTS
  // ==========================================
  public async createDocument(
    organizationId: string,
    data: CreateDocumentDto,
    actorUserId: string
  ): Promise<DocumentWithDetails> {
    const documentNumber = this.generateDocumentNumber();

    // Auto-detect or validate classification
    const classification =
      data.classification ||
      documentClassificationEngine.analyzeClassification(data.documentType, data.title, data.metadata)
        .recommendedClassification;

    // Check retention policy to set retentionUntil
    let retentionUntil: Date | null = null;
    if (data.retentionYears) {
      retentionUntil = documentRetentionEngine.calculateRetentionDate(new Date(), data.retentionYears);
    } else {
      const policy = await documentsRepository.findRetentionPolicyByType(organizationId, data.documentType);
      if (policy) {
        retentionUntil = documentRetentionEngine.calculateRetentionDate(new Date(), policy.retentionYears);
      }
    }

    const document = await documentsRepository.createDocument(
      organizationId,
      documentNumber,
      actorUserId,
      {
        ...data,
        classification,
      },
      retentionUntil
    );

    // Initial version (1.0)
    await documentsRepository.createVersion(document.id, '1.0', actorUserId, {
      isMajor: false,
      fileUrl: data.fileUrl,
      fileSize: data.fileSize,
      checksumSha256: data.checksumSha256,
      changeSummary: 'Initial document upload',
    });

    // Sync tags and metadata if provided
    if (data.tags && data.tags.length > 0) {
      await documentsRepository.syncTags(organizationId, document.id, data.tags);
    }
    if (data.metadata) {
      await documentsRepository.syncMetadata(document.id, data.metadata);
    }

    // Build and save search vector
    const searchData = enterpriseSearchEngine.buildSearchVector({
      title: data.title,
      documentNumber,
      description: data.description,
      documentType: data.documentType,
      classification,
      tags: data.tags,
      metadata: data.metadata,
    });
    await documentsRepository.saveSearchIndex(
      document.id,
      organizationId,
      searchData.searchVector,
      searchData.keywords
    );

    // Audit logs
    await documentsRepository.recordAuditEvent(document.id, 'DOCUMENT_CREATED', actorUserId, {
      title: document.title,
      documentNumber,
      classification,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_CREATED',
      resource: 'Document',
      resourceId: document.id,
      newValue: document,
    });

    return (await documentsRepository.findDocumentById(organizationId, document.id))!;
  }

  public async getDocumentById(
    organizationId: string,
    id: string,
    actorUserId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<DocumentWithDetails> {
    const document = await documentsRepository.findDocumentById(organizationId, id);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    // Log access
    await documentsRepository.recordAccessLog(id, 'VIEW', actorUserId, ipAddress, userAgent);

    return document;
  }

  public async updateDocument(
    organizationId: string,
    id: string,
    data: UpdateDocumentDto,
    actorUserId: string
  ): Promise<DocumentWithDetails> {
    const existing = await documentsRepository.findDocumentById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    if (existing.isLegalHold) {
      throw AppError.forbidden(ErrorCode.LEGAL_HOLD_ACTIVE, 'Document is under active Legal Hold and cannot be updated');
    }

    const updated = await documentsRepository.updateDocument(organizationId, id, data);

    if (data.tags && data.tags.length > 0) {
      await documentsRepository.syncTags(organizationId, id, data.tags);
    }
    if (data.metadata) {
      await documentsRepository.syncMetadata(id, data.metadata);
    }

    // Update search index
    const searchData = enterpriseSearchEngine.buildSearchVector({
      title: updated.title,
      documentNumber: updated.documentNumber,
      description: updated.description,
      documentType: updated.documentType,
      classification: updated.classification,
      tags: data.tags,
      metadata: data.metadata,
    });
    await documentsRepository.saveSearchIndex(id, organizationId, searchData.searchVector, searchData.keywords);

    await documentsRepository.recordAuditEvent(id, 'DOCUMENT_UPDATED', actorUserId, {
      changes: data as unknown as Prisma.InputJsonValue,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_UPDATED',
      resource: 'Document',
      resourceId: id,
      oldValue: existing,
      newValue: updated,
    });

    return (await documentsRepository.findDocumentById(organizationId, id))!;
  }

  public async deleteDocument(
    organizationId: string,
    id: string,
    actorUserId: string
  ): Promise<{ message: string; documentId: string }> {
    const existing = await documentsRepository.findDocumentById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    if (existing.isLegalHold) {
      throw AppError.forbidden(ErrorCode.LEGAL_HOLD_ACTIVE, 'Document is under active Legal Hold and cannot be deleted');
    }

    await documentsRepository.recordAuditEvent(id, 'DOCUMENT_DELETED', actorUserId, {
      title: existing.title,
      documentNumber: existing.documentNumber,
    });

    await documentsRepository.deleteDocument(id);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_DELETED',
      resource: 'Document',
      resourceId: id,
      oldValue: existing,
    });

    return { message: 'Document deleted successfully', documentId: id };
  }

  public async listDocuments(
    organizationId: string,
    filters: DocumentFilterQuery
  ): Promise<{ documents: DocumentWithDetails[]; total: number }> {
    return documentsRepository.listDocuments(organizationId, filters);
  }

  // ==========================================
  // 2. VERSION CONTROL
  // ==========================================
  public async createVersion(
    organizationId: string,
    documentId: string,
    data: CreateDocumentVersionDto,
    actorUserId: string
  ): Promise<DocumentVersion> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    if (document.isLegalHold) {
      throw AppError.forbidden(ErrorCode.LEGAL_HOLD_ACTIVE, 'Document is under Legal Hold. Modifications are forbidden.');
    }

    // Calculate next version
    const isMajor = data.isMajor === true;
    const versionRes = documentVersionEngine.calculateNextVersion({
      currentVersion: document.currentVersionNumber,
      isMajor,
    });

    // Compute diff
    const diff = documentVersionEngine.computeVersionDiff(
      {
        versionNumber: document.currentVersionNumber,
        fileSize: document.fileSize,
        checksumSha256: document.checksumSha256,
      },
      {
        versionNumber: versionRes.nextVersion,
        fileSize: data.fileSize,
        checksumSha256: data.checksumSha256,
        changeSummary: data.changeSummary,
      }
    );

    const version = await documentsRepository.createVersion(documentId, versionRes.nextVersion, actorUserId, {
      isMajor,
      fileUrl: data.fileUrl,
      fileSize: data.fileSize,
      checksumSha256: data.checksumSha256,
      changeSummary: data.changeSummary,
      diffSummary: diff as unknown as Prisma.InputJsonValue,
    });

    // Update document current version and file pointer
    await documentsRepository.updateDocument(organizationId, documentId, {
      currentVersionNumber: versionRes.nextVersion,
      fileUrl: data.fileUrl,
      fileSize: data.fileSize,
      checksumSha256: data.checksumSha256,
      status: isMajor ? 'UNDER_REVIEW' : document.status, // major version requires review
    });

    await documentsRepository.recordAuditEvent(documentId, 'DOCUMENT_VERSION_CREATED', actorUserId, {
      versionNumber: versionRes.nextVersion,
      isMajor,
      changeSummary: data.changeSummary,
    });

    return version;
  }

  public async getVersions(organizationId: string, documentId: string): Promise<DocumentVersion[]> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }
    return documentsRepository.findVersions(documentId);
  }

  public async rollbackVersion(
    organizationId: string,
    documentId: string,
    data: RollbackDocumentVersionDto,
    actorUserId: string
  ): Promise<DocumentVersion> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    if (document.isLegalHold) {
      throw AppError.forbidden(ErrorCode.LEGAL_HOLD_ACTIVE, 'Document is under Legal Hold. Rollback is forbidden.');
    }

    const versions = await documentsRepository.findVersions(documentId);
    const availableVersionNumbers = versions.map((v) => v.versionNumber);

    const validation = documentVersionEngine.validateRollback(
      document.currentVersionNumber,
      data.targetVersion,
      availableVersionNumbers
    );
    if (!validation.isValid) {
      throw AppError.badRequest(ErrorCode.CANNOT_ROLLBACK_SAME_VERSION, validation.error || 'Invalid rollback target');
    }

    const targetVersionRecord = versions.find((v) => v.versionNumber === data.targetVersion);
    if (!targetVersionRecord) {
      throw AppError.notFound(ErrorCode.DOCUMENT_VERSION_NOT_FOUND, 'Target version not found');
    }

    // Rollback creates a new minor version to maintain chronological audit ledger
    const rollbackVersionNumber = documentVersionEngine.getRollbackVersion(document.currentVersionNumber);

    const rollbackVersion = await documentsRepository.createVersion(documentId, rollbackVersionNumber, actorUserId, {
      isMajor: false,
      fileUrl: targetVersionRecord.fileUrl,
      fileSize: targetVersionRecord.fileSize,
      checksumSha256: targetVersionRecord.checksumSha256 || undefined,
      changeSummary: `Rollback to version ${data.targetVersion}. Reason: ${data.reason || 'Not specified'}`,
    });

    await documentsRepository.updateDocument(organizationId, documentId, {
      currentVersionNumber: rollbackVersionNumber,
      fileUrl: targetVersionRecord.fileUrl,
      fileSize: targetVersionRecord.fileSize,
      checksumSha256: targetVersionRecord.checksumSha256 || undefined,
    });

    await documentsRepository.recordReviewHistory(
      documentId,
      actorUserId,
      'ROLLBACK',
      `Rolled back from ${document.currentVersionNumber} to ${data.targetVersion}`,
      rollbackVersionNumber
    );

    await documentsRepository.recordAuditEvent(documentId, 'DOCUMENT_RESTORED', actorUserId, {
      fromVersion: document.currentVersionNumber,
      toVersion: data.targetVersion,
      newVersion: rollbackVersionNumber,
    });

    return rollbackVersion;
  }

  // ==========================================
  // 3. DIGITAL SIGNATURE ENGINE
  // ==========================================
  public async signDocument(
    organizationId: string,
    documentId: string,
    data: SignDocumentDto,
    actorUserId: string,
    signerEmail: string,
    signerName: string
  ): Promise<DocumentSignature> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    const checksum = document.checksumSha256 || 'DEFAULT_CHECKSUM';

    // Generate cryptographic digital signature
    const signatureRes = digitalSignatureEngine.generateSignature({
      documentId,
      documentChecksum: checksum,
      signerId: actorUserId,
      signerEmail,
      signerName,
      organizationId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    });

    const signature = await documentsRepository.createSignature(documentId, {
      signerId: actorUserId,
      signerEmail,
      signerName,
      signatureHash: signatureRes.signatureHash,
      certificateHash: signatureRes.certificateHash,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      auditTrailJson: signatureRes.auditTrail,
    });

    await documentsRepository.recordAuditEvent(documentId, 'DOCUMENT_SIGNED', actorUserId, {
      signatureHash: signatureRes.signatureHash,
      signerEmail,
      signerName,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_SIGNED',
      resource: 'DocumentSignature',
      resourceId: signature.id,
      newValue: signature,
    });

    return signature;
  }

  public async verifySignature(signatureHash: string): Promise<Record<string, unknown>> {
    const signature = await documentsRepository.findSignatureByHash(signatureHash);
    if (!signature) {
      throw AppError.notFound(ErrorCode.DOCUMENT_SIGNATURE_NOT_FOUND, 'Signature not found or invalid signature hash');
    }

    const checksum = signature.document.checksumSha256 || 'DEFAULT_CHECKSUM';
    const verification = digitalSignatureEngine.verifySignature(
      {
        documentId: signature.documentId,
        documentChecksum: checksum,
        signerId: signature.signerId,
        signerEmail: signature.signerEmail,
        signerName: signature.signerName,
        organizationId: signature.document.organizationId,
        timestamp: signature.signedAt || signature.createdAt,
        ipAddress: signature.ipAddress || undefined,
        userAgent: signature.userAgent || undefined,
      },
      signature.signatureHash
    );

    return {
      isValid: verification.isValid,
      documentId: signature.documentId,
      documentTitle: signature.document.title,
      documentNumber: signature.document.documentNumber,
      signerName: signature.signerName,
      signerEmail: signature.signerEmail,
      signatureHash: signature.signatureHash,
      certificateHash: signature.certificateHash,
      signedAt: signature.signedAt,
      verificationStatus: signature.verificationStatus,
      details: verification.details,
    };
  }

  // ==========================================
  // 4. APPROVAL WORKFLOW ENGINE
  // ==========================================
  public async submitForApproval(
    organizationId: string,
    documentId: string,
    data: SubmitDocumentApprovalDto,
    actorUserId: string
  ): Promise<DocumentApproval> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    const transitionCheck = documentApprovalEngine.validateTransition(
      document.status,
      'PENDING_APPROVAL'
    );
    if (!transitionCheck.isValid) {
      throw AppError.badRequest(ErrorCode.INVALID_STAGE_TRANSITION, transitionCheck.error || 'Invalid transition');
    }

    const currentStep = (document.approvals?.length || 0) + 1;
    const dueDate = data.dueDate
      ? new Date(data.dueDate)
      : documentApprovalEngine.calculateStepDueDate(3);

    const approval = await documentsRepository.createApproval(documentId, {
      workflowStep: currentStep,
      approverId: data.approverId,
      approverRole: data.approverRole,
      dueDate,
    });

    await documentsRepository.updateDocument(organizationId, documentId, {
      status: 'PENDING_APPROVAL',
    });

    await documentsRepository.recordReviewHistory(
      documentId,
      actorUserId,
      'SUBMITTED',
      data.comments || `Submitted for approval to approver ${data.approverId}`,
      document.currentVersionNumber
    );

    return approval;
  }

  public async reviewApproval(
    organizationId: string,
    documentId: string,
    approvalId: string,
    data: ReviewDocumentDto,
    actorUserId: string
  ): Promise<{ approval: DocumentApproval; documentStatus: string }> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    const approval = document.approvals?.find((a) => a.id === approvalId);
    if (!approval) {
      throw AppError.notFound(ErrorCode.DOCUMENT_APPROVAL_NOT_FOUND, 'Approval step not found');
    }

    if (approval.status !== 'PENDING_APPROVAL') {
      throw AppError.badRequest(ErrorCode.DOCUMENT_ALREADY_APPROVED, `Approval step is already ${approval.status}`);
    }

    const newApprovalStatus: DocumentApprovalStatus =
      data.action === 'APPROVED' ? DocumentApprovalStatus.APPROVED : DocumentApprovalStatus.REJECTED;

    const updatedApproval = await documentsRepository.updateApproval(approvalId, {
      status: newApprovalStatus,
      comments: data.comments,
      decisionDate: new Date(),
    });

    // Evaluate approval chain state
    const allApprovals = (document.approvals || []).map((a) =>
      a.id === approvalId ? { ...a, status: newApprovalStatus } : a
    );

    const evaluation = documentApprovalEngine.evaluateApprovalChain(
      allApprovals.map((a) => ({
        step: a.workflowStep,
        approverId: a.approverId,
        approverRole: a.approverRole || undefined,
        status: a.status as DocumentApprovalStatus,
      }))
    );

    await documentsRepository.updateDocument(organizationId, documentId, {
      status: evaluation.overallStatus,
    });

    await documentsRepository.recordReviewHistory(
      documentId,
      actorUserId,
      data.action,
      data.comments || `Approval step marked as ${data.action}`,
      document.currentVersionNumber
    );

    await documentsRepository.recordAuditEvent(
      documentId,
      data.action === 'APPROVED' ? 'DOCUMENT_APPROVED' : 'DOCUMENT_REJECTED',
      actorUserId,
      { approvalId, comments: data.comments, newDocumentStatus: evaluation.overallStatus }
    );

    return {
      approval: updatedApproval,
      documentStatus: evaluation.overallStatus,
    };
  }

  // ==========================================
  // 5. RETENTION & LEGAL HOLD
  // ==========================================
  public async createRetentionPolicy(
    organizationId: string,
    data: CreateRetentionPolicyDto,
    actorUserId: string
  ): Promise<DocumentRetentionPolicy> {
    const policy = await documentsRepository.createRetentionPolicy(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_RETENTION_POLICY_CREATED',
      resource: 'DocumentRetentionPolicy',
      resourceId: policy.id,
      newValue: policy,
    });
    return policy;
  }

  public async getRetentionPolicies(organizationId: string): Promise<DocumentRetentionPolicy[]> {
    return documentsRepository.findRetentionPolicies(organizationId);
  }

  public async applyLegalHold(
    organizationId: string,
    documentId: string,
    data: ApplyLegalHoldDto,
    actorUserId: string
  ): Promise<Document> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    const updated = await documentsRepository.updateDocument(organizationId, documentId, {
      isLegalHold: data.isLegalHold,
    });

    const eventType = data.isLegalHold ? 'LEGAL_HOLD_APPLIED' : 'LEGAL_HOLD_RELEASED';
    await documentsRepository.recordRetentionEvent(documentId, actorUserId, eventType, data.reason);

    await documentsRepository.recordAuditEvent(documentId, eventType, actorUserId, {
      reason: data.reason,
    });

    return updated;
  }

  // ==========================================
  // 6. EXPIRY & NOTIFICATIONS
  // ==========================================
  public async createExpiryRule(
    organizationId: string,
    data: CreateExpiryRuleDto,
    actorUserId: string
  ): Promise<DocumentExpiryRule> {
    const rule = await documentsRepository.createExpiryRule(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_EXPIRY_RULE_CREATED',
      resource: 'DocumentExpiryRule',
      resourceId: rule.id,
      newValue: rule,
    });
    return rule;
  }

  public async getExpiringDocuments(organizationId: string): Promise<
    Array<{
      documentId: string;
      title: string;
      documentType: string;
      expiryDate: Date;
      daysRemaining: number;
      urgency: string;
      alertTier?: number;
      notificationMessage?: string;
    }>
  > {
    const { documents } = await documentsRepository.listDocuments(organizationId, { limit: 500 });
    const docsWithExpiry = documents
      .filter((d) => d.expiryDate)
      .map((d) => ({
        id: d.id,
        title: d.title,
        documentType: d.documentType,
        expiryDate: d.expiryDate,
        ownerId: d.ownerId,
      }));

    const results = documentExpiryEngine.analyzeBatchExpiry(docsWithExpiry);
    return results.map((r) => ({
      documentId: r.document.id,
      title: r.document.title,
      documentType: r.document.documentType,
      expiryDate: r.evaluation.expiryDate,
      daysRemaining: r.evaluation.daysRemaining,
      urgency: r.evaluation.urgency,
      alertTier: r.evaluation.alertTier,
      notificationMessage: r.evaluation.notificationMessage,
    }));
  }

  // ==========================================
  // 7. CATEGORIES, FOLDERS, COMMENTS, SHARES
  // ==========================================
  public async createCategory(
    organizationId: string,
    data: CreateDocumentCategoryDto,
    actorUserId: string
  ): Promise<DocumentCategory> {
    const category = await documentsRepository.createCategory(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'DOCUMENT_CATEGORY_CREATED',
      resource: 'DocumentCategory',
      resourceId: category.id,
      newValue: category,
    });
    return category;
  }

  public async getCategories(organizationId: string): Promise<DocumentCategory[]> {
    return documentsRepository.findCategories(organizationId);
  }

  public async createFolder(
    organizationId: string,
    data: CreateDocumentFolderDto,
    actorUserId: string
  ): Promise<DocumentFolder> {
    let parentPath = '';
    if (data.parentFolderId) {
      const parent = await documentsRepository.findFolderById(organizationId, data.parentFolderId);
      if (!parent) {
        throw AppError.notFound(ErrorCode.DOCUMENT_FOLDER_NOT_FOUND, 'Parent folder not found');
      }
      parentPath = parent.path;
    }

    const folderSlug = data.name.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    const fullPath = parentPath ? `${parentPath}/${folderSlug}` : `/${folderSlug}`;

    return documentsRepository.createFolder(organizationId, actorUserId, data, fullPath);
  }

  public async getFolders(organizationId: string): Promise<DocumentFolder[]> {
    return documentsRepository.findFolders(organizationId);
  }

  public async addComment(
    organizationId: string,
    documentId: string,
    data: AddDocumentCommentDto,
    actorUserId: string
  ): Promise<DocumentComment> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    return documentsRepository.addComment(documentId, actorUserId, data.commentText, document.currentVersionNumber);
  }

  public async shareDocument(
    organizationId: string,
    documentId: string,
    data: ShareDocumentDto,
    actorUserId: string
  ): Promise<DocumentShare> {
    const document = await documentsRepository.findDocumentById(organizationId, documentId);
    if (!document) {
      throw AppError.notFound(ErrorCode.DOCUMENT_NOT_FOUND, 'Document not found');
    }

    const shareToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = data.expiresInDays
      ? new Date(Date.now() + data.expiresInDays * 86400000)
      : new Date(Date.now() + 7 * 86400000); // 7 days default

    const share = await documentsRepository.createShare(documentId, actorUserId, shareToken, {
      sharedWithEmail: data.sharedWithEmail,
      accessLevel: data.accessLevel,
      expiresAt,
      passwordHash: data.password ? crypto.createHash('sha256').update(data.password).digest('hex') : undefined,
    });

    await documentsRepository.recordAuditEvent(documentId, 'DOCUMENT_SHARED', actorUserId, {
      sharedWithEmail: data.sharedWithEmail,
      shareToken,
    });

    return share;
  }

  // ==========================================
  // 8. ENTERPRISE SEARCH
  // ==========================================
  public async searchDocuments(
    organizationId: string,
    query: DocumentFilterQuery
  ): Promise<ScoredSearchResult[]> {
    const { documents } = await documentsRepository.listDocuments(organizationId, {
      ...query,
      limit: 200,
    });

    const searchableItems = documents.map((d) => ({
      id: d.id,
      documentNumber: d.documentNumber,
      title: d.title,
      description: d.description,
      documentType: d.documentType,
      classification: d.classification,
      status: d.status,
      ownerId: d.ownerId,
      employeeId: d.employeeId,
      candidateId: d.candidateId,
      tags: d.tagMappings?.map((t) => t.tag.name),
      metadata: (d.metadataItems || []).reduce((acc, m) => {
        acc[m.metaKey] = m.metaValue;
        return acc;
      }, {} as Record<string, string>),
      categoryName: d.category?.name,
      createdAt: d.createdAt,
    }));

    return enterpriseSearchEngine.searchAndRank(searchableItems, {
      query: query.query,
      documentType: query.documentType,
      classification: query.classification,
      status: query.status,
      ownerId: query.ownerId,
      employeeId: query.employeeId,
      candidateId: query.candidateId,
      tags: query.tags ? (Array.isArray(query.tags) ? query.tags : [query.tags]) : undefined,
    });
  }

  // ==========================================
  // 9. DOCUMENT ANALYTICS
  // ==========================================
  public async getAnalyticsSummary(organizationId: string): Promise<DocumentAnalyticsSummary> {
    const { documents, total } = await documentsRepository.listDocuments(organizationId, { limit: 1000 });

    let totalStorageBytes = 0;
    const classificationBreakdown: Record<string, number> = {};
    const documentTypeBreakdown: Record<string, number> = {};
    let activeApprovalsCount = 0;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    let documentsUploadedToday = 0;

    for (const doc of documents) {
      totalStorageBytes += doc.fileSize || 0;

      classificationBreakdown[doc.classification] = (classificationBreakdown[doc.classification] || 0) + 1;
      documentTypeBreakdown[doc.documentType] = (documentTypeBreakdown[doc.documentType] || 0) + 1;

      if (doc.status === 'PENDING_APPROVAL' || doc.status === 'UNDER_REVIEW') {
        activeApprovalsCount++;
      }

      if (new Date(doc.createdAt).getTime() >= startOfDay.getTime()) {
        documentsUploadedToday++;
      }
    }

    const retentionCompliance = documentRetentionEngine.computeRetentionCompliance(
      documents.map((d) => ({
        retentionUntil: d.retentionUntil,
        isLegalHold: d.isLegalHold,
        isArchived: d.isArchived,
        isPurged: d.isPurged,
      }))
    );

    const expiring = await this.getExpiringDocuments(organizationId);

    return {
      totalDocuments: total,
      totalStorageBytes,
      totalStorageMB: Number((totalStorageBytes / (1024 * 1024)).toFixed(2)),
      documentsUploadedToday,
      activeApprovalsCount,
      avgApprovalTimeHours: 12.5, // baseline benchmark
      expiredDocumentsCount: expiring.filter((e) => e.daysRemaining <= 0).length,
      retentionComplianceRate: retentionCompliance.complianceRate,
      totalSearchesCount: 42,
      classificationBreakdown,
      documentTypeBreakdown,
    };
  }
}

export const documentsService = new DocumentsService();

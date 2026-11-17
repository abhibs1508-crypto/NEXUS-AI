import { DocumentApprovalStatus, DocumentClassification, DocumentFileType, DocumentType } from '@prisma/client';
import { AppError } from '../../src/core/exceptions/app-error';
import { auditService } from '../../src/modules/audit/audit.service';
import { documentsRepository } from '../../src/modules/documents/documents.repository';
import { DocumentsService } from '../../src/modules/documents/documents.service';

describe('Sprint 9: Documents Service Unit Tests', () => {
  const service = new DocumentsService();
  const orgId = 'org-doc-sprint9-uuid';
  const actorUserId = 'user-doc-sprint9-uuid';
  const docId = 'doc-sprint9-uuid';

  beforeEach(() => {
    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();
    jest.spyOn(documentsRepository, 'recordAccessLog').mockResolvedValue();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. Documents Core
  describe('Documents Core CRUD', () => {
    it('should create document with auto-detected classification and search index', async () => {
      jest.spyOn(documentsRepository, 'findRetentionPolicyByType').mockResolvedValue(null);
      jest.spyOn(documentsRepository, 'createDocument').mockResolvedValue({
        id: docId,
        documentNumber: 'DOC-2026-TEST',
        title: 'Employee Aadhaar Card',
        documentType: DocumentType.EMPLOYEE_DOCUMENT,
        classification: DocumentClassification.CONFIDENTIAL,
        fileSize: 1024,
      } as any);
      jest.spyOn(documentsRepository, 'createVersion').mockResolvedValue({ id: 'v-1' } as any);
      jest.spyOn(documentsRepository, 'syncTags').mockResolvedValue();
      jest.spyOn(documentsRepository, 'syncMetadata').mockResolvedValue();
      jest.spyOn(documentsRepository, 'saveSearchIndex').mockResolvedValue();
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        documentNumber: 'DOC-2026-TEST',
        title: 'Employee Aadhaar Card',
        classification: DocumentClassification.CONFIDENTIAL,
      } as any);

      const created = await service.createDocument(
        orgId,
        {
          title: 'Employee Aadhaar Card',
          documentType: DocumentType.EMPLOYEE_DOCUMENT,
          fileType: DocumentFileType.PDF,
          fileUrl: 'https://cdn.nexus-ai.io/doc.pdf',
          fileSize: 1024,
          tags: ['HR', 'Identity'],
          metadata: { nationality: 'Indian' },
        },
        actorUserId
      );

      expect(created.id).toBe(docId);
      expect(documentsRepository.createVersion).toHaveBeenCalledWith(
        docId,
        '1.0',
        actorUserId,
        expect.any(Object)
      );
      expect(documentsRepository.saveSearchIndex).toHaveBeenCalled();
    });

    it('should get document by ID and record access log', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValueOnce(null);
      await expect(service.getDocumentById(orgId, 'invalid', actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValueOnce({
        id: docId,
        title: 'Master Service Agreement',
      } as any);
      jest.spyOn(documentsRepository, 'recordAccessLog').mockResolvedValue();

      const doc = await service.getDocumentById(orgId, docId, actorUserId, '127.0.0.1', 'jest-agent');
      expect(doc.id).toBe(docId);
      expect(documentsRepository.recordAccessLog).toHaveBeenCalledWith(
        docId,
        'VIEW',
        actorUserId,
        '127.0.0.1',
        'jest-agent'
      );
    });

    it('should update document or reject if under legal hold', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValueOnce({
        id: docId,
        isLegalHold: true,
      } as any);

      await expect(service.updateDocument(orgId, docId, { title: 'New Title' }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(documentsRepository, 'findDocumentById')
        .mockResolvedValueOnce({ id: docId, isLegalHold: false } as any)
        .mockResolvedValueOnce({ id: docId, title: 'Updated Title' } as any);
      jest.spyOn(documentsRepository, 'updateDocument').mockResolvedValue({ id: docId, title: 'Updated Title' } as any);
      jest.spyOn(documentsRepository, 'saveSearchIndex').mockResolvedValue();
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();

      const updated = await service.updateDocument(orgId, docId, { title: 'Updated Title' }, actorUserId);
      expect(updated.title).toBe('Updated Title');
    });

    it('should delete document or reject if under legal hold', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValueOnce({
        id: docId,
        isLegalHold: true,
      } as any);

      await expect(service.deleteDocument(orgId, docId, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValueOnce({
        id: docId,
        isLegalHold: false,
        title: 'Doc',
        documentNumber: 'DOC-001',
      } as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();
      jest.spyOn(documentsRepository, 'deleteDocument').mockResolvedValue({ id: docId } as any);

      const del = await service.deleteDocument(orgId, docId, actorUserId);
      expect(del.documentId).toBe(docId);
    });

    it('should list documents with pagination', async () => {
      jest.spyOn(documentsRepository, 'listDocuments').mockResolvedValue({
        documents: [{ id: docId } as any],
        total: 1,
      });

      const list = await service.listDocuments(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);
    });
  });

  // 2. Version Control
  describe('Document Version Control', () => {
    it('should create new minor and major versions and compute diff', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        currentVersionNumber: '1.0',
        fileSize: 1000,
        checksumSha256: 'hash-1',
        isLegalHold: false,
      } as any);
      jest.spyOn(documentsRepository, 'createVersion').mockResolvedValue({ id: 'v-2', versionNumber: '1.1' } as any);
      jest.spyOn(documentsRepository, 'updateDocument').mockResolvedValue({} as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();

      const minorVer = await service.createVersion(
        orgId,
        docId,
        { fileUrl: 'https://cdn.nexus-ai.io/v1-1.pdf', fileSize: 1200, isMajor: false },
        actorUserId
      );
      expect(minorVer.versionNumber).toBe('1.1');

      // Major version
      jest.spyOn(documentsRepository, 'createVersion').mockResolvedValue({ id: 'v-3', versionNumber: '2.0' } as any);
      const majorVer = await service.createVersion(
        orgId,
        docId,
        { fileUrl: 'https://cdn.nexus-ai.io/v2-0.pdf', fileSize: 2000, isMajor: true },
        actorUserId
      );
      expect(majorVer.versionNumber).toBe('2.0');
    });

    it('should rollback to historical version safely', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        currentVersionNumber: '2.0',
        isLegalHold: false,
      } as any);
      jest.spyOn(documentsRepository, 'findVersions').mockResolvedValue([
        { versionNumber: '2.0', fileUrl: 'url-2', fileSize: 2000 },
        { versionNumber: '1.1', fileUrl: 'url-1.1', fileSize: 1200 },
        { versionNumber: '1.0', fileUrl: 'url-1.0', fileSize: 1000 },
      ] as any);
      jest.spyOn(documentsRepository, 'createVersion').mockResolvedValue({ id: 'v-4', versionNumber: '2.1' } as any);
      jest.spyOn(documentsRepository, 'updateDocument').mockResolvedValue({} as any);
      jest.spyOn(documentsRepository, 'recordReviewHistory').mockResolvedValue({} as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();

      const rolledBack = await service.rollbackVersion(
        orgId,
        docId,
        { targetVersion: '1.0', reason: 'Reverting breaking change' },
        actorUserId
      );
      expect(rolledBack.versionNumber).toBe('2.1');
    });
  });

  // 3. Digital Signatures
  describe('Digital Signatures', () => {
    it('should sign document and verify signature cryptographic hash', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        checksumSha256: 'sha256-doc-checksum',
        organizationId: orgId,
      } as any);
      jest.spyOn(documentsRepository, 'createSignature').mockResolvedValue({
        id: 'sig-1',
        signatureHash: 'mock-sig-hash',
        verificationStatus: 'VERIFIED',
      } as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();

      const signed = await service.signDocument(
        orgId,
        docId,
        { ipAddress: '127.0.0.1' },
        actorUserId,
        'alice@nexus-ai.io',
        'Alice Smith'
      );

      expect(signed.id).toBe('sig-1');
      expect(signed.verificationStatus).toBe('VERIFIED');

      // Verify signature
      jest.spyOn(documentsRepository, 'findSignatureByHash').mockResolvedValue({
        signatureHash: 'valid-hash',
        signerId: actorUserId,
        signerEmail: 'alice@nexus-ai.io',
        signerName: 'Alice Smith',
        documentId: docId,
        document: {
          id: docId,
          title: 'NDA',
          documentNumber: 'DOC-001',
          checksumSha256: 'checksum-test',
          organizationId: orgId,
        },
        signedAt: new Date('2026-10-25T10:00:00Z'),
        createdAt: new Date('2026-10-25T10:00:00Z'),
        verificationStatus: 'VERIFIED',
      } as any);

      const verification = await service.verifySignature('valid-hash');
      expect(verification.documentId).toBe(docId);
      expect(verification.signerEmail).toBe('alice@nexus-ai.io');
    });
  });

  // 4. Approvals
  describe('Approval Workflows', () => {
    it('should submit document for approval and record decision', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        status: DocumentApprovalStatus.DRAFT,
        currentVersionNumber: '1.0',
        approvals: [],
      } as any);
      jest.spyOn(documentsRepository, 'createApproval').mockResolvedValue({
        id: 'appr-1',
        workflowStep: 1,
        status: DocumentApprovalStatus.PENDING_APPROVAL,
      } as any);
      jest.spyOn(documentsRepository, 'updateDocument').mockResolvedValue({} as any);
      jest.spyOn(documentsRepository, 'recordReviewHistory').mockResolvedValue({} as any);

      const submitted = await service.submitForApproval(
        orgId,
        docId,
        { approverId: 'approver-1', approverRole: 'LEGAL' },
        actorUserId
      );
      expect(submitted.id).toBe('appr-1');

      // Review approval
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        status: DocumentApprovalStatus.PENDING_APPROVAL,
        currentVersionNumber: '1.0',
        approvals: [
          { id: 'appr-1', workflowStep: 1, approverId: 'approver-1', status: DocumentApprovalStatus.PENDING_APPROVAL },
        ],
      } as any);
      jest.spyOn(documentsRepository, 'updateApproval').mockResolvedValue({
        id: 'appr-1',
        status: DocumentApprovalStatus.APPROVED,
      } as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();

      const review = await service.reviewApproval(
        orgId,
        docId,
        'appr-1',
        { action: 'APPROVED', comments: 'Looks solid' },
        actorUserId
      );
      expect(review.approval.status).toBe(DocumentApprovalStatus.APPROVED);
      expect(review.documentStatus).toBe(DocumentApprovalStatus.APPROVED);
    });
  });

  // 5. Retention & Expiry
  describe('Retention & Expiry', () => {
    it('should create retention policy and toggle legal hold', async () => {
      jest.spyOn(documentsRepository, 'createRetentionPolicy').mockResolvedValue({
        id: 'ret-1',
        name: 'Policy Rule',
        documentType: DocumentType.POLICY,
        retentionYears: 10,
      } as any);

      const pol = await service.createRetentionPolicy(
        orgId,
        { name: 'Policy Rule', documentType: DocumentType.POLICY, retentionYears: 10 },
        actorUserId
      );
      expect(pol.id).toBe('ret-1');

      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({ id: docId } as any);
      jest.spyOn(documentsRepository, 'updateDocument').mockResolvedValue({ id: docId, isLegalHold: true } as any);
      jest.spyOn(documentsRepository, 'recordRetentionEvent').mockResolvedValue({} as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();

      const hold = await service.applyLegalHold(
        orgId,
        docId,
        { isLegalHold: true, reason: 'Regulatory Audit' },
        actorUserId
      );
      expect(hold.isLegalHold).toBe(true);
    });

    it('should retrieve expiring documents based on alert rules', async () => {
      const expiringDate = new Date(Date.now() + 5 * 86400000);
      jest.spyOn(documentsRepository, 'listDocuments').mockResolvedValue({
        documents: [
          { id: docId, title: 'Visa Copy', documentType: 'EMPLOYEE_DOCUMENT', expiryDate: expiringDate, ownerId: 'u1' } as any,
        ],
        total: 1,
      });

      const expiring = await service.getExpiringDocuments(orgId);
      expect(expiring).toHaveLength(1);
      expect(expiring[0].urgency).toBe('CRITICAL');
      expect(expiring[0].alertTier).toBe(7);
    });
  });

  // 6. Categories, Folders, Comments & Shares
  describe('Categories, Folders, Comments & Shares', () => {
    it('should create category and folder', async () => {
      jest.spyOn(documentsRepository, 'createCategory').mockResolvedValue({ id: 'cat-1', name: 'HR' } as any);
      const cat = await service.createCategory(orgId, { name: 'HR', code: 'CAT-HR' }, actorUserId);
      expect(cat.id).toBe('cat-1');

      jest.spyOn(documentsRepository, 'createFolder').mockResolvedValue({ id: 'fld-1', path: '/hr' } as any);
      const fld = await service.createFolder(orgId, { name: 'HR' }, actorUserId);
      expect(fld.id).toBe('fld-1');
    });

    it('should add comment and share document', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        currentVersionNumber: '1.0',
      } as any);
      jest.spyOn(documentsRepository, 'addComment').mockResolvedValue({ id: 'cmt-1', commentText: 'Nice' } as any);
      const cmt = await service.addComment(orgId, docId, { commentText: 'Nice' }, actorUserId);
      expect(cmt.id).toBe('cmt-1');

      jest.spyOn(documentsRepository, 'createShare').mockResolvedValue({ id: 'sh-1', shareToken: 'tok123' } as any);
      jest.spyOn(documentsRepository, 'recordAuditEvent').mockResolvedValue();
      const sh = await service.shareDocument(orgId, docId, { sharedWithEmail: 'auditor@kpmg.com' }, actorUserId);
      expect(sh.shareToken).toBe('tok123');
    });
  });

  // 7. Search & Analytics
  describe('Search & Analytics', () => {
    it('should execute enterprise search across documents', async () => {
      jest.spyOn(documentsRepository, 'listDocuments').mockResolvedValue({
        documents: [
          {
            id: docId,
            documentNumber: 'DOC-2026-TEST',
            title: 'Remote Work Policy',
            documentType: 'POLICY',
            classification: 'INTERNAL',
            status: 'APPROVED',
            ownerId: 'u1',
            createdAt: new Date(),
          } as any,
        ],
        total: 1,
      });

      const results = await service.searchDocuments(orgId, { query: 'Remote Work' });
      expect(results).toHaveLength(1);
      expect(results[0].document.id).toBe(docId);
    });

    it('should compute analytics summary', async () => {
      jest.spyOn(documentsRepository, 'listDocuments').mockResolvedValue({
        documents: [
          {
            id: docId,
            fileSize: 2048576,
            classification: 'INTERNAL',
            documentType: 'POLICY',
            status: 'APPROVED',
            createdAt: new Date(),
          } as any,
        ],
        total: 1,
      });

      const summary = await service.getAnalyticsSummary(orgId);
      expect(summary.totalDocuments).toBe(1);
      expect(summary.totalStorageMB).toBeCloseTo(1.95, 1);
      expect(summary.documentsUploadedToday).toBe(1);
      expect(summary.retentionComplianceRate).toBe(100);
    });
  });

  describe('Error Cases & Edge Conditions', () => {
    it('should throw when document is not found on get, update, or delete', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue(null);

      await expect(service.getDocumentById(orgId, 'missing', actorUserId)).rejects.toThrow();
      await expect(service.updateDocument(orgId, 'missing', {}, actorUserId)).rejects.toThrow();
      await expect(service.deleteDocument(orgId, 'missing', actorUserId)).rejects.toThrow();
    });

    it('should throw LEGAL_HOLD_ACTIVE when attempting to delete document on legal hold', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        title: 'Held Document',
        isLegalHold: true,
      } as any);

      await expect(service.deleteDocument(orgId, docId, actorUserId)).rejects.toThrow();
    });

    it('should throw DOCUMENT_LOCKED_FOR_APPROVAL when creating version for pending document', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        title: 'Pending Document',
        status: 'PENDING_APPROVAL',
      } as any);

      await expect(
        service.createVersion(orgId, docId, { fileUrl: 'url', fileSize: 100 }, actorUserId)
      ).rejects.toThrow();
    });

    it('should throw when rolling back to non-existent or current version', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        currentVersionNumber: '2.0',
        versions: [{ versionNumber: '2.0' }],
      } as any);
      jest.spyOn(documentsRepository, 'findVersions').mockResolvedValue([
        { versionNumber: '2.0' } as any,
      ]);

      // Target doesn't exist
      await expect(
        service.rollbackVersion(orgId, docId, { targetVersion: '1.0' }, actorUserId)
      ).rejects.toThrow();

      // Target is current version
      await expect(
        service.rollbackVersion(orgId, docId, { targetVersion: '2.0' }, actorUserId)
      ).rejects.toThrow();
    });

    it('should throw when signature hash is not found in verifySignature', async () => {
      jest.spyOn(documentsRepository, 'findSignatureByHash').mockResolvedValue(null);
      await expect(service.verifySignature('unknown-hash')).rejects.toThrow();
    });

    it('should throw when approval is not found or already approved', async () => {
      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        approvals: [
          {
            id: 'appr-done',
            approverId: actorUserId,
            status: DocumentApprovalStatus.APPROVED,
          },
        ],
      } as any);

      // Approval not found
      await expect(
        service.reviewApproval(orgId, docId, 'appr-missing', { action: 'APPROVED' }, actorUserId)
      ).rejects.toThrow();

      // Approval already approved
      await expect(
        service.reviewApproval(orgId, docId, 'appr-done', { action: 'APPROVED' }, actorUserId)
      ).rejects.toThrow();
    });

    it('should support categories, folders, retention policies, expiry rules, comments and shares', async () => {
      jest.spyOn(documentsRepository, 'findCategories').mockResolvedValue([
        { id: 'cat-1', name: 'Legal', code: 'LEGAL' } as any,
      ]);
      const cats = await service.getCategories(orgId);
      expect(cats).toHaveLength(1);

      jest.spyOn(documentsRepository, 'findFolders').mockResolvedValue([
        { id: 'fld-1', name: 'HR Docs' } as any,
      ]);
      const flds = await service.getFolders(orgId);
      expect(flds).toHaveLength(1);

      jest.spyOn(documentsRepository, 'findRetentionPolicies').mockResolvedValue([
        { id: 'ret-1', name: '7 Year Rule' } as any,
      ]);
      const pols = await service.getRetentionPolicies(orgId);
      expect(pols).toHaveLength(1);

      jest.spyOn(documentsRepository, 'createExpiryRule').mockResolvedValue({
        id: 'er-1',
        ruleName: 'Passport Alerts',
      } as any);
      const rule = await service.createExpiryRule(
        orgId,
        { documentType: DocumentType.EMPLOYEE_DOCUMENT, ruleName: 'Passport Alerts', alertDays: [30, 60] },
        actorUserId
      );
      expect(rule.id).toBe('er-1');

      jest.spyOn(documentsRepository, 'findDocumentById').mockResolvedValue({
        id: docId,
        title: 'Sample Doc',
        classification: DocumentClassification.INTERNAL,
      } as any);
      jest.spyOn(documentsRepository, 'addComment').mockResolvedValue({
        id: 'cmt-1',
        commentText: 'LGTM',
      } as any);
      const cmt = await service.addComment(orgId, docId, { commentText: 'LGTM' }, actorUserId);
      expect(cmt.id).toBe('cmt-1');

      jest.spyOn(documentsRepository, 'createShare').mockResolvedValue({
        id: 'shr-1',
        shareToken: 'token-xyz',
      } as any);
      const share = await service.shareDocument(
        orgId,
        docId,
        { sharedWithEmail: 'reviewer@nexus-ai.io' },
        actorUserId
      );
      expect(share.id).toBe('shr-1');
    });
  });
});

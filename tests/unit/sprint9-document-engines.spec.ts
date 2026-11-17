import { DocumentApprovalStatus, DocumentClassification, DocumentType, RetentionAction } from '@prisma/client';
import {
  documentVersionEngine,
  documentApprovalEngine,
  documentRetentionEngine,
  documentExpiryEngine,
  documentClassificationEngine,
  digitalSignatureEngine,
  enterpriseSearchEngine,
} from '../../src/modules/document-engines';

describe('Sprint 9: Document Business & AI Engines Unit Tests', () => {
  // 1. DocumentVersionEngine Tests
  describe('DocumentVersionEngine', () => {
    it('should parse semantic version correctly', () => {
      expect(documentVersionEngine.parseVersion('1.0')).toEqual({ major: 1, minor: 0 });
      expect(documentVersionEngine.parseVersion('2.15')).toEqual({ major: 2, minor: 15 });
      expect(documentVersionEngine.parseVersion('invalid')).toEqual({ major: 1, minor: 0 });
    });

    it('should calculate next version for minor and major increments', () => {
      const minorRes = documentVersionEngine.calculateNextVersion({ currentVersion: '1.2', isMajor: false });
      expect(minorRes.nextVersion).toBe('1.3');
      expect(minorRes.isMajor).toBe(false);

      const majorRes = documentVersionEngine.calculateNextVersion({ currentVersion: '1.2', isMajor: true });
      expect(majorRes.nextVersion).toBe('2.0');
      expect(majorRes.isMajor).toBe(true);
    });

    it('should compute version diff and delta metrics', () => {
      const diff = documentVersionEngine.computeVersionDiff(
        { versionNumber: '1.0', fileSize: 1000, checksumSha256: 'hash-a' },
        { versionNumber: '1.1', fileSize: 1250, checksumSha256: 'hash-b', changeSummary: 'Updated section 3' }
      );

      expect(diff.fileSizeDeltaBytes).toBe(250);
      expect(diff.hasFileChanged).toBe(true);
      expect(diff.changeSummary).toContain('+250 bytes');
    });

    it('should validate rollback constraints', () => {
      const available = ['1.0', '1.1', '2.0'];
      expect(documentVersionEngine.validateRollback('2.0', '1.1', available).isValid).toBe(true);
      expect(documentVersionEngine.validateRollback('2.0', '2.0', available).isValid).toBe(false);
      expect(documentVersionEngine.validateRollback('2.0', '0.9', available).isValid).toBe(false);
      expect(documentVersionEngine.getRollbackVersion('2.0')).toBe('2.1');
    });
  });

  // 2. DocumentApprovalEngine Tests
  describe('DocumentApprovalEngine', () => {
    it('should validate valid and invalid state transitions', () => {
      expect(
        documentApprovalEngine.validateTransition(
          DocumentApprovalStatus.DRAFT,
          DocumentApprovalStatus.PENDING_APPROVAL
        ).isValid
      ).toBe(true);

      expect(
        documentApprovalEngine.validateTransition(
          DocumentApprovalStatus.APPROVED,
          DocumentApprovalStatus.PENDING_APPROVAL
        ).isValid
      ).toBe(false);
    });

    it('should evaluate multi-step approval chains correctly', () => {
      // Empty chain
      expect(documentApprovalEngine.evaluateApprovalChain([]).isFullyApproved).toBe(true);

      // Pending chain
      const pendingChain = [
        { step: 1, approverId: 'u1', status: DocumentApprovalStatus.APPROVED },
        { step: 2, approverId: 'u2', status: DocumentApprovalStatus.PENDING_APPROVAL },
      ];
      const evalPending = documentApprovalEngine.evaluateApprovalChain(pendingChain);
      expect(evalPending.isFullyApproved).toBe(false);
      expect(evalPending.currentStep).toBe(2);
      expect(evalPending.nextStepApproverId).toBe('u2');

      // Rejected chain
      const rejectedChain = [
        { step: 1, approverId: 'u1', status: DocumentApprovalStatus.REJECTED },
        { step: 2, approverId: 'u2', status: DocumentApprovalStatus.PENDING_APPROVAL },
      ];
      const evalRejected = documentApprovalEngine.evaluateApprovalChain(rejectedChain);
      expect(evalRejected.isRejected).toBe(true);
      expect(evalRejected.overallStatus).toBe(DocumentApprovalStatus.REJECTED);

      // Fully approved chain
      const approvedChain = [
        { step: 1, approverId: 'u1', status: DocumentApprovalStatus.APPROVED },
        { step: 2, approverId: 'u2', status: DocumentApprovalStatus.APPROVED },
      ];
      expect(documentApprovalEngine.evaluateApprovalChain(approvedChain).isFullyApproved).toBe(true);
    });

    it('should calculate step due dates', () => {
      const dueDate = documentApprovalEngine.calculateStepDueDate(5);
      expect(dueDate.getTime()).toBeGreaterThan(Date.now());
    });
  });

  // 3. DocumentRetentionEngine Tests
  describe('DocumentRetentionEngine', () => {
    it('should calculate retention date properly', () => {
      const start = new Date('2020-01-01');
      const until = documentRetentionEngine.calculateRetentionDate(start, 7);
      expect(until.getFullYear()).toBe(2027);
    });

    it('should prioritize legal hold above expiry actions', () => {
      const evalResult = documentRetentionEngine.evaluateRetention({
        documentType: DocumentType.CONTRACT,
        creationDate: new Date('2010-01-01'),
        retentionYears: 7,
        actionOnExpiry: RetentionAction.AUTO_PURGE,
        isLegalHold: true,
      });

      expect(evalResult.isLegalHoldActive).toBe(true);
      expect(evalResult.canPurge).toBe(false);
      expect(evalResult.status).toBe('ON_HOLD');
      expect(evalResult.recommendedAction).toBe(RetentionAction.LEGAL_HOLD);
    });

    it('should trigger action required when retention expired without legal hold', () => {
      const evalResult = documentRetentionEngine.evaluateRetention({
        documentType: DocumentType.EMPLOYEE_DOCUMENT,
        creationDate: new Date('2010-01-01'),
        retentionYears: 5,
        actionOnExpiry: RetentionAction.AUTO_ARCHIVE,
        isLegalHold: false,
      });

      expect(evalResult.isExpired).toBe(true);
      expect(evalResult.canArchive).toBe(true);
      expect(evalResult.status).toBe('ACTION_REQUIRED');
      expect(evalResult.recommendedAction).toBe(RetentionAction.AUTO_ARCHIVE);
    });

    it('should compute retention compliance summary', () => {
      const docs = [
        { retentionUntil: new Date('2030-01-01'), isLegalHold: false, isArchived: false, isPurged: false },
        { retentionUntil: new Date('2020-01-01'), isLegalHold: true, isArchived: false, isPurged: false },
        { retentionUntil: new Date('2020-01-01'), isLegalHold: false, isArchived: false, isPurged: false }, // non-compliant
      ];

      const summary = documentRetentionEngine.computeRetentionCompliance(docs);
      expect(summary.totalDocuments).toBe(3);
      expect(summary.legalHoldDocuments).toBe(1);
      expect(summary.retentionExpiredDocuments).toBe(1);
      expect(summary.complianceRate).toBeCloseTo(66.7, 1);
    });
  });

  // 4. DocumentExpiryEngine Tests
  describe('DocumentExpiryEngine', () => {
    it('should identify expired documents', () => {
      const expired = documentExpiryEngine.evaluateExpiry(new Date(Date.now() - 86400000), 'Passport');
      expect(expired.isExpired).toBe(true);
      expect(expired.alertTier).toBe(0);
      expect(expired.urgency).toBe('CRITICAL');
    });

    it('should identify warnings across 7, 30, 60, 90 days', () => {
      const warn7 = documentExpiryEngine.evaluateExpiry(new Date(Date.now() + 5 * 86400000), 'Visa');
      expect(warn7.alertTier).toBe(7);
      expect(warn7.urgency).toBe('CRITICAL');

      const warn30 = documentExpiryEngine.evaluateExpiry(new Date(Date.now() + 20 * 86400000), 'Insurance');
      expect(warn30.alertTier).toBe(30);
      expect(warn30.urgency).toBe('HIGH');

      const warn60 = documentExpiryEngine.evaluateExpiry(new Date(Date.now() + 45 * 86400000), 'Certificate');
      expect(warn60.alertTier).toBe(60);
      expect(warn60.urgency).toBe('MEDIUM');

      const warn90 = documentExpiryEngine.evaluateExpiry(new Date(Date.now() + 80 * 86400000), 'License');
      expect(warn90.alertTier).toBe(90);
      expect(warn90.urgency).toBe('LOW');

      const safe = documentExpiryEngine.evaluateExpiry(new Date(Date.now() + 150 * 86400000), 'License');
      expect(safe.requiresNotification).toBe(false);
    });

    it('should batch analyze and sort expiry items by urgency', () => {
      const items = [
        { id: '1', title: 'Doc 60', documentType: 'VISA', expiryDate: new Date(Date.now() + 45 * 86400000), ownerId: 'u1' },
        { id: '2', title: 'Doc 7', documentType: 'PASSPORT', expiryDate: new Date(Date.now() + 3 * 86400000), ownerId: 'u2' },
      ];

      const analyzed = documentExpiryEngine.analyzeBatchExpiry(items);
      expect(analyzed).toHaveLength(2);
      expect(analyzed[0].document.id).toBe('2'); // closer expiry first
    });
  });

  // 5. DocumentClassificationEngine Tests
  describe('DocumentClassificationEngine', () => {
    it('should map baseline default classifications by document type', () => {
      expect(documentClassificationEngine.getDefaultClassification(DocumentType.POLICY)).toBe(
        DocumentClassification.INTERNAL
      );
      expect(documentClassificationEngine.getDefaultClassification(DocumentType.PAYROLL_DOCUMENT)).toBe(
        DocumentClassification.RESTRICTED
      );
      expect(documentClassificationEngine.getDefaultClassification(DocumentType.EMPLOYEE_DOCUMENT)).toBe(
        DocumentClassification.CONFIDENTIAL
      );
    });

    it('should detect PII keywords and elevate classification', () => {
      const piiCheck = documentClassificationEngine.analyzeClassification(
        DocumentType.EMPLOYEE_DOCUMENT,
        'Employee Aadhaar and PAN Card Copy'
      );
      expect(piiCheck.recommendedClassification).toBe(DocumentClassification.CONFIDENTIAL);
      expect(piiCheck.detectedPiiTypes).toContain('GOVERNMENT_ID');

      const salaryCheck = documentClassificationEngine.analyzeClassification(
        DocumentType.PAYROLL_DOCUMENT,
        'Executive Compensation and CTC Structure'
      );
      expect(salaryCheck.recommendedClassification).toBe(DocumentClassification.RESTRICTED);
      expect(salaryCheck.detectedPiiTypes).toContain('FINANCIAL_COMPENSATION');
    });

    it('should correctly evaluate user role access authorization', () => {
      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.RESTRICTED, ['EMPLOYEE'])
      ).toBe(false);

      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.RESTRICTED, ['ADMIN'])
      ).toBe(true);

      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.RESTRICTED, ['EMPLOYEE'], true)
      ).toBe(true); // isOwner

      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.PUBLIC, [])
      ).toBe(true);

      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.INTERNAL, ['EMPLOYEE'])
      ).toBe(true);

      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.CONFIDENTIAL, ['HR_MANAGER'])
      ).toBe(true);

      expect(
        documentClassificationEngine.canUserAccessClassification(DocumentClassification.CONFIDENTIAL, ['EMPLOYEE'])
      ).toBe(false);
    });

    it('should classify contracts, ndas and public handbooks', () => {
      const contractCheck = documentClassificationEngine.analyzeClassification(
        DocumentType.CONTRACT,
        'Mutual NDA and Intellectual Property Transfer Agreement'
      );
      expect(contractCheck.recommendedClassification).toBe(DocumentClassification.RESTRICTED);

      const handbookCheck = documentClassificationEngine.analyzeClassification(
        DocumentType.POLICY,
        'Employee Public Handbook and Press Release'
      );
      expect(handbookCheck.recommendedClassification).toBe(DocumentClassification.PUBLIC);

      const standardCheck = documentClassificationEngine.analyzeClassification(
        DocumentType.LEGAL_DOCUMENT,
        'Standard Court Affidavit'
      );
      expect(standardCheck.recommendedClassification).toBe(DocumentClassification.RESTRICTED);
    });
  });

  // 6. DigitalSignatureEngine Tests
  describe('DigitalSignatureEngine', () => {
    const sampleInput = {
      documentId: 'doc-1234',
      documentChecksum: 'sha256-abcde',
      signerId: 'user-789',
      signerEmail: 'john.doe@nexus.io',
      signerName: 'John Doe',
      organizationId: 'org-nexus',
      timestamp: new Date('2026-10-25T10:00:00Z'),
      ipAddress: '192.168.1.1',
    };

    it('should generate verifiable digital signature and certificate hash', () => {
      const generated = digitalSignatureEngine.generateSignature(sampleInput);
      expect(generated.signatureHash).toBeDefined();
      expect(generated.certificateHash).toBeDefined();
      expect(generated.verificationStatus).toBe('VERIFIED');
      expect(generated.auditTrail.documentId).toBe('doc-1234');
    });

    it('should verify signature authenticity', () => {
      const generated = digitalSignatureEngine.generateSignature(sampleInput);
      const verification = digitalSignatureEngine.verifySignature(sampleInput, generated.signatureHash);
      expect(verification.isValid).toBe(true);

      const invalidVerification = digitalSignatureEngine.verifySignature(sampleInput, 'tampered-hash-value');
      expect(invalidVerification.isValid).toBe(false);
    });
  });

  // 7. EnterpriseSearchEngine Tests
  describe('EnterpriseSearchEngine', () => {
    it('should build normalized search vectors and extract keywords', () => {
      const vectorData = enterpriseSearchEngine.buildSearchVector({
        title: 'Information Security Policy 2026',
        documentNumber: 'DOC-SEC-001',
        description: 'Corporate cybersecurity guidelines and protocols',
        documentType: 'POLICY',
        classification: 'INTERNAL',
        categoryName: 'Compliance',
        tags: ['Security', 'ISO27001'],
        metadata: { author: 'CISO' },
      });

      expect(vectorData.searchVector).toContain('information security policy');
      expect(vectorData.keywords).toContain('iso27001');
      expect(vectorData.keywords).toContain('ciso');
    });

    it('should search, filter and rank documents by relevance score', () => {
      const docs = [
        {
          id: '1',
          documentNumber: 'DOC-POL-001',
          title: 'Remote Work Policy',
          description: 'Guidelines for remote work',
          documentType: 'POLICY',
          classification: 'INTERNAL',
          status: 'APPROVED',
          ownerId: 'u1',
          tags: ['HR', 'Remote'],
          createdAt: new Date('2026-01-01'),
        },
        {
          id: '2',
          documentNumber: 'DOC-SEC-002',
          title: 'Data Privacy Guidelines',
          description: 'GDPR and compliance standard',
          documentType: 'COMPLIANCE_DOCUMENT',
          classification: 'RESTRICTED',
          status: 'APPROVED',
          ownerId: 'u2',
          tags: ['Privacy', 'GDPR'],
          createdAt: new Date('2026-02-01'),
        },
      ];

      // Exact number search
      const resNum = enterpriseSearchEngine.searchAndRank(docs, { query: 'DOC-POL-001' });
      expect(resNum).toHaveLength(1);
      expect(resNum[0].document.id).toBe('1');
      expect(resNum[0].score).toBeGreaterThanOrEqual(100);

      // Title/tag search
      const resPrivacy = enterpriseSearchEngine.searchAndRank(docs, { query: 'privacy' });
      expect(resPrivacy).toHaveLength(1);
      expect(resPrivacy[0].document.id).toBe('2');

      // Filter by classification
      const resFilter = enterpriseSearchEngine.searchAndRank(docs, { classification: 'RESTRICTED' });
      expect(resFilter).toHaveLength(1);
      expect(resFilter[0].document.id).toBe('2');

      // Partial document number match
      const resPartialNum = enterpriseSearchEngine.searchAndRank(docs, { query: 'SEC-002' });
      expect(resPartialNum).toHaveLength(1);
      expect(resPartialNum[0].document.id).toBe('2');

      // Tags filtering
      const resTags = enterpriseSearchEngine.searchAndRank(docs, { tags: ['Remote'] });
      expect(resTags).toHaveLength(1);
      expect(resTags[0].document.id).toBe('1');

      // Date range filtering
      const resDate = enterpriseSearchEngine.searchAndRank(docs, {
        startDate: new Date('2026-01-15'),
        endDate: new Date('2026-02-15'),
      });
      expect(resDate).toHaveLength(1);
      expect(resDate[0].document.id).toBe('2');

      // Metadata & description matching
      const docsWithMeta = [
        {
          id: '3',
          documentNumber: 'DOC-3',
          title: 'Architecture Blueprint',
          description: 'Microservices and Kubernetes cluster design',
          documentType: 'POLICY',
          classification: 'INTERNAL',
          status: 'APPROVED',
          ownerId: 'u1',
          categoryName: 'Infrastructure',
          metadata: { author: 'Cloud Architect', region: 'us-east-1' },
          createdAt: new Date('2026-03-01'),
        },
      ];
      const resMeta = enterpriseSearchEngine.searchAndRank(docsWithMeta, { query: 'kubernetes' });
      expect(resMeta).toHaveLength(1);
      expect(resMeta[0].matchedFields).toContain('description');

      const resCat = enterpriseSearchEngine.searchAndRank(docsWithMeta, { query: 'infrastructure' });
      expect(resCat).toHaveLength(1);
      expect(resCat[0].matchedFields).toContain('category');

      const resAuthor = enterpriseSearchEngine.searchAndRank(docsWithMeta, { query: 'cloud architect' });
      expect(resAuthor).toHaveLength(1);
      expect(resAuthor[0].matchedFields).toContain('metadata');
    });
  });
});

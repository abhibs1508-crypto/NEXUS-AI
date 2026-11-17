import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { documentsService } from '../../src/modules/documents/documents.service';

describe('Sprint 9: Enterprise Document Management System (DMS) Integration Tests', () => {
  const orgId = '11111111-2222-4333-8444-555555555555';
  const userId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  const sessionId = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
  const restrictedSessionId = 'cccccccc-dddd-4eee-8fff-000000000000';
  const docId = '22222222-3333-4444-8555-666666666666';

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'chief-knowledge-officer@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'guest@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['document.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'document.read' } }]
        : ALL_PERMISSIONS.map((p) => ({ permission: { name: p.name } }));

      return Promise.resolve({
        id: args.where.id,
        userId,
        organizationId: orgId,
        isRevoked: false,
        expiresAt: new Date(Date.now() + 86400000),
        user: {
          id: userId,
          organizationId: orgId,
          email: isRestricted ? 'guest@nexus-ai.io' : 'chief-knowledge-officer@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'Acme Corp',
            slug: 'acme-corp',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      });
    });

    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. Dual Feature Flag Enforcement
  describe('Dual Feature Flag Protection', () => {
    it('should return 403 when DOCUMENT_MANAGEMENT feature flag is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation(async (_orgId, flag) => {
        if (flag === 'DOCUMENT_MANAGEMENT') return false;
        return true;
      });

      const res = await request(app)
        .get('/api/v1/documents')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  // 2. RBAC Enforcement
  describe('RBAC Protection', () => {
    it('should return 403 when user lacks document.write permission', async () => {
      const res = await request(app)
        .post('/api/v1/documents')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({
          title: 'Unauthorized Policy',
          documentType: 'POLICY',
          fileType: 'PDF',
          fileUrl: 'https://cdn.nexus-ai.io/doc.pdf',
          fileSize: 1024,
        });

      expect(res.status).toBe(403);
    });

    it('should return 403 when user lacks document.manage permission', async () => {
      const res = await request(app)
        .delete(`/api/v1/documents/${docId}`)
        .set('Authorization', `Bearer ${restrictedToken}`);

      expect(res.status).toBe(403);
    });
  });

  // 3. Document CRUD Integration
  describe('Document CRUD Integration', () => {
    it('POST /api/v1/documents - should create a document', async () => {
      jest.spyOn(documentsService, 'createDocument').mockResolvedValue({
        id: docId,
        documentNumber: 'DOC-2026-TEST',
        title: 'Information Security Policy',
        documentType: 'POLICY',
        classification: 'INTERNAL',
      } as any);

      const res = await request(app)
        .post('/api/v1/documents')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Information Security Policy',
          documentType: 'POLICY',
          fileType: 'PDF',
          fileUrl: 'https://cdn.nexus-ai.io/infosec.pdf',
          fileSize: 1024,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(docId);
    });

    it('GET /api/v1/documents - should list documents', async () => {
      jest.spyOn(documentsService, 'listDocuments').mockResolvedValue({
        documents: [{ id: docId, title: 'Test Document' } as any],
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/documents')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(1);
    });

    it('GET /api/v1/documents/:id - should get document by ID', async () => {
      jest.spyOn(documentsService, 'getDocumentById').mockResolvedValue({
        id: docId,
        title: 'Test Document',
      } as any);

      const res = await request(app)
        .get(`/api/v1/documents/${docId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(docId);
    });

    it('PATCH /api/v1/documents/:id - should update document metadata', async () => {
      jest.spyOn(documentsService, 'updateDocument').mockResolvedValue({
        id: docId,
        title: 'Updated Policy Title',
      } as any);

      const res = await request(app)
        .patch(`/api/v1/documents/${docId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Updated Policy Title',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Policy Title');
    });

    it('DELETE /api/v1/documents/:id - should delete document', async () => {
      jest.spyOn(documentsService, 'deleteDocument').mockResolvedValue({
        message: 'Document deleted successfully',
        documentId: docId,
      });

      const res = await request(app)
        .delete(`/api/v1/documents/${docId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.documentId).toBe(docId);
    });
  });

  // 4. Version Control Integration
  describe('Document Versioning Integration', () => {
    it('POST /api/v1/documents/:id/versions - should create a new version', async () => {
      jest.spyOn(documentsService, 'createVersion').mockResolvedValue({
        id: 'ver-2',
        versionNumber: '1.1',
        isMajor: false,
      } as any);

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/versions`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          fileUrl: 'https://cdn.nexus-ai.io/v1-1.pdf',
          fileSize: 2048,
          changeSummary: 'Minor revision',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.versionNumber).toBe('1.1');
    });

    it('GET /api/v1/documents/:id/versions - should get version history', async () => {
      jest.spyOn(documentsService, 'getVersions').mockResolvedValue([
        { id: 'ver-1', versionNumber: '1.0' } as any,
      ]);

      const res = await request(app)
        .get(`/api/v1/documents/${docId}/versions`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('POST /api/v1/documents/:id/versions/rollback - should rollback version', async () => {
      jest.spyOn(documentsService, 'rollbackVersion').mockResolvedValue({
        id: 'ver-3',
        versionNumber: '2.1',
      } as any);

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/versions/rollback`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          targetVersion: '1.0',
          reason: 'Emergency revert',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.versionNumber).toBe('2.1');
    });
  });

  // 5. Digital Signatures Integration
  describe('Digital Signatures Integration', () => {
    it('POST /api/v1/documents/:id/signatures - should digitally sign document', async () => {
      jest.spyOn(documentsService, 'signDocument').mockResolvedValue({
        id: 'sig-1',
        signatureHash: 'mock-sig-hash',
        verificationStatus: 'VERIFIED',
      } as any);

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/signatures`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({});

      expect(res.status).toBe(201);
      expect(res.body.data.verificationStatus).toBe('VERIFIED');
    });

    it('GET /api/v1/documents/signatures/verify/:hash - public verification endpoint', async () => {
      jest.spyOn(documentsService, 'verifySignature').mockResolvedValue({
        isValid: true,
        documentId: docId,
        signerName: 'Ada Lovelace',
        signatureHash: 'hash-abc',
      });

      const res = await request(app)
        .get('/api/v1/documents/signatures/verify/hash-abc')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.isValid).toBe(true);
    });
  });

  // 6. Approval Workflows Integration
  describe('Approval Workflows Integration', () => {
    it('POST /api/v1/documents/:id/approvals/submit - should submit for approval', async () => {
      const approverId = '33333333-4444-4555-8666-777777777777';
      jest.spyOn(documentsService, 'submitForApproval').mockResolvedValue({
        id: 'appr-1',
        workflowStep: 1,
        approverId,
      } as any);

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/approvals/submit`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          approverId,
          approverRole: 'LEGAL',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('appr-1');
    });

    it('POST /api/v1/documents/:id/approvals/:approvalId/review - should review approval', async () => {
      jest.spyOn(documentsService, 'reviewApproval').mockResolvedValue({
        approval: { id: 'appr-1', status: 'APPROVED' } as any,
        documentStatus: 'APPROVED',
      });

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/approvals/appr-1/review`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          action: 'APPROVED',
          comments: 'Approved',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.documentStatus).toBe('APPROVED');
    });
  });

  // 7. Retention & Expiry Integration
  describe('Retention & Expiry Integration', () => {
    it('POST /api/v1/documents/retention/policies - should create retention policy', async () => {
      jest.spyOn(documentsService, 'createRetentionPolicy').mockResolvedValue({
        id: 'rp-1',
        name: 'Standard Retention',
        documentType: 'POLICY',
        retentionYears: 10,
      } as any);

      const res = await request(app)
        .post('/api/v1/documents/retention/policies')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Standard Retention',
          documentType: 'POLICY',
          retentionYears: 10,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('rp-1');
    });

    it('PATCH /api/v1/documents/:id/retention/legal-hold - should toggle legal hold', async () => {
      jest.spyOn(documentsService, 'applyLegalHold').mockResolvedValue({
        id: docId,
        isLegalHold: true,
      } as any);

      const res = await request(app)
        .patch(`/api/v1/documents/${docId}/retention/legal-hold`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          isLegalHold: true,
          reason: 'Regulatory Inquiry',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.isLegalHold).toBe(true);
    });

    it('POST /api/v1/documents/expiry/rules - should create expiry rule', async () => {
      jest.spyOn(documentsService, 'createExpiryRule').mockResolvedValue({
        id: 'er-1',
        ruleName: 'Passport Alerts',
      } as any);

      const res = await request(app)
        .post('/api/v1/documents/expiry/rules')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          documentType: 'EMPLOYEE_DOCUMENT',
          ruleName: 'Passport Alerts',
          alertDays: [90, 60, 30, 7],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('er-1');
    });

    it('GET /api/v1/documents/expiry/alerts - should get expiring documents', async () => {
      jest.spyOn(documentsService, 'getExpiringDocuments').mockResolvedValue([
        {
          documentId: docId,
          title: 'Passport Copy',
          documentType: 'EMPLOYEE_DOCUMENT',
          expiryDate: new Date(),
          urgency: 'CRITICAL',
          daysRemaining: 5,
        },
      ]);

      const res = await request(app)
        .get('/api/v1/documents/expiry/alerts')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });
  });

  // 8. Categories, Folders, Comments & Shares Integration
  describe('Categories, Folders, Comments & Shares Integration', () => {
    it('POST /api/v1/documents/categories - should create category', async () => {
      jest.spyOn(documentsService, 'createCategory').mockResolvedValue({
        id: 'cat-1',
        name: 'Financial Statements',
        code: 'CAT-FIN',
      } as any);

      const res = await request(app)
        .post('/api/v1/documents/categories')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Financial Statements',
          code: 'CAT-FIN',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('cat-1');
    });

    it('POST /api/v1/documents/folders - should create folder', async () => {
      jest.spyOn(documentsService, 'createFolder').mockResolvedValue({
        id: 'fld-1',
        name: 'Contracts',
        path: '/contracts',
      } as any);

      const res = await request(app)
        .post('/api/v1/documents/folders')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Contracts',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('fld-1');
    });

    it('POST /api/v1/documents/:id/comments - should add comment', async () => {
      jest.spyOn(documentsService, 'addComment').mockResolvedValue({
        id: 'cmt-1',
        commentText: 'Please review section 2',
      } as any);

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/comments`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          commentText: 'Please review section 2',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('cmt-1');
    });

    it('POST /api/v1/documents/:id/shares - should share document', async () => {
      jest.spyOn(documentsService, 'shareDocument').mockResolvedValue({
        id: 'sh-1',
        shareToken: 'secret-token-123',
      } as any);

      const res = await request(app)
        .post(`/api/v1/documents/${docId}/shares`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          sharedWithEmail: 'auditor@kpmg.com',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.shareToken).toBe('secret-token-123');
    });
  });

  // 9. Search & Analytics Integration
  describe('Search & Analytics Integration', () => {
    it('GET /api/v1/documents/search - should search documents', async () => {
      jest.spyOn(documentsService, 'searchDocuments').mockResolvedValue([
        {
          document: { id: docId, title: 'Remote Work Policy' } as any,
          score: 80,
          matchedFields: ['title:exact'],
        },
      ]);

      const res = await request(app)
        .get('/api/v1/documents/search')
        .query({ query: 'Remote Work Policy' })
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('GET /api/v1/documents/analytics - should return analytics summary', async () => {
      jest.spyOn(documentsService, 'getAnalyticsSummary').mockResolvedValue({
        totalDocuments: 10,
        totalStorageBytes: 10485760,
        totalStorageMB: 10.0,
        documentsUploadedToday: 2,
        activeApprovalsCount: 1,
        avgApprovalTimeHours: 12.0,
        expiredDocumentsCount: 0,
        retentionComplianceRate: 100.0,
        totalSearchesCount: 50,
        classificationBreakdown: { INTERNAL: 8, CONFIDENTIAL: 2 },
        documentTypeBreakdown: { POLICY: 10 },
      });

      const res = await request(app)
        .get('/api/v1/documents/analytics')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalDocuments).toBe(10);
    });
  });
});

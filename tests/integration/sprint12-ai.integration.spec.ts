import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { FeatureFlagKey } from '../../src/modules/features/features.constants';
import { featuresService } from '../../src/modules/features/features.service';
import { QdrantRepository } from '../../src/modules/ai/vector-db/qdrant.repository';
import { AiSourceType, AiSyncStatus, AiIngestionStatus } from '../../src/modules/ai/ai-shared/ai.types';

jest.setTimeout(30000);

describe('Sprint 12: AI Knowledge Layer & Semantic Search Integration Tests', () => {
  const orgId = '55555555-5555-4555-8555-555555555555';
  const userId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  const sessionId = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
  const restrictedSessionId = 'cccccccc-dddd-4eee-8fff-000000000000';

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    jest.clearAllMocks();
    QdrantRepository.clearMemoryStore();

    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'ai-lead@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'restricted-user@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['employee.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'employee.read' } }]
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
          email: isRestricted ? 'restricted-user@nexus-ai.io' : 'ai-lead@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'Nexus Enterprise',
            slug: 'nexus-enterprise',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                id: 'role-1',
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      });
    });

    // Default feature flags: both HRMS and AI_WORKFORCE_INTELLIGENCE enabled
    jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
      if (key === FeatureFlagKey.HRMS || key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) {
        return Promise.resolve(true);
      }
      return Promise.resolve(false);
    });
  });

  describe('1. GET /api/v1/ai/collections', () => {
    it('should list all 8 core enterprise vector collections', async () => {
      const res = await request(app)
        .get('/api/v1/ai/collections')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(8);

      const colNames = res.body.data.map((c: any) => c.name);
      expect(colNames).toContain('employees');
      expect(colNames).toContain('documents');
      expect(colNames).toContain('policies');
      expect(colNames).toContain('recruitment');
      expect(colNames).toContain('learning');
      expect(colNames).toContain('performance');
      expect(colNames).toContain('engagement');
      expect(colNames).toContain('knowledge');
    });
  });

  describe('2. POST /api/v1/ai/search', () => {
    it('should execute semantic vector search and return ranked citations', async () => {
      // Mock search query logging
      jest.spyOn(prisma.aiSemanticQuery, 'create').mockResolvedValue({
        id: 'query-101',
        organizationId: orgId,
        userId,
        queryText: 'paternity leave allowance',
        topK: 5,
        scoreThreshold: 0.5,
        targetCollection: 'policies',
        latencyMs: 15,
        createdAt: new Date(),
      } as any);

      // Seed a vector in memory store
      const repo = new QdrantRepository();
      await repo.upsertPoints('policies', [
        {
          id: 'vec-policy-1',
          vector: new Array(768).fill(0.1),
          payload: {
            organizationId: orgId,
            sourceId: 'src-1',
            chunkId: 'chk-1',
            title: 'Parental Leave Policy',
            sourceType: 'POLICY',
            collectionName: 'policies',
            chunkIndex: 0,
            content: 'Full-time employees receive 4 weeks of paid paternity leave.',
            createdAt: new Date().toISOString(),
          },
        },
      ]);

      const res = await request(app)
        .post('/api/v1/ai/search')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          query: 'paternity leave allowance',
          collection: 'policies',
          topK: 5,
          scoreThreshold: 0.1,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.query).toBe('paternity leave allowance');
      expect(res.body.data.results).toBeDefined();
    });

    it('should reject empty search query with validation error 400', async () => {
      const res = await request(app)
        .post('/api/v1/ai/search')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          query: '',
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should reject access if AI_WORKFORCE_INTELLIGENCE feature is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .post('/api/v1/ai/search')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          query: 'any query',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should reject access if user lacks ai.search permission', async () => {
      const res = await request(app)
        .post('/api/v1/ai/search')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({
          query: 'test query',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('3. GET /api/v1/ai/search/history', () => {
    it('should retrieve search history for the user', async () => {
      jest.spyOn(prisma.aiSemanticQuery, 'findMany').mockResolvedValue([
        {
          id: 'q-1',
          organizationId: orgId,
          userId,
          queryText: 'health insurance policy',
          topK: 5,
          scoreThreshold: 0.7,
          latencyMs: 25,
          createdAt: new Date(),
          results: [],
        } as any,
      ]);

      const res = await request(app)
        .get('/api/v1/ai/search/history?limit=10')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].queryText).toBe('health insurance policy');
    });
  });

  describe('4. GET /api/v1/ai/search/sources', () => {
    it('should list knowledge sources in the organization', async () => {
      jest.spyOn(prisma.aiKnowledgeSource, 'findMany').mockResolvedValue([
        {
          id: 'src-1',
          organizationId: orgId,
          name: 'Employee Handbook 2026',
          sourceType: AiSourceType.DOCUMENT,
          collectionName: 'documents',
          syncStatus: AiSyncStatus.SYNCED,
          totalChunks: 12,
          totalTokens: 2500,
          lastSyncedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);
      jest.spyOn(prisma.aiKnowledgeSource, 'count').mockResolvedValue(1);

      const res = await request(app)
        .get('/api/v1/ai/search/sources')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sources).toHaveLength(1);
      expect(res.body.data.sources[0].name).toBe('Employee Handbook 2026');
    });
  });

  describe('5. POST /api/v1/ai/ingest/document/:id', () => {
    it('should ingest and vectorize DMS document from Sprint 9', async () => {
      const docId = '12345678-1234-1234-1234-123456789abc';

      const mockDoc = {
        id: docId,
        organizationId: orgId,
        title: 'Q4 Financial Disclosure & Policy',
        documentNumber: 'DOC-2026-0099',
        classification: 'INTERNAL',
        documentType: 'COMPANY_POLICY',
        fileType: 'PDF',
        fileUrl: 'https://storage.nexus-ai.io/docs/q4-policy.pdf',
        currentVersionNumber: '1.0',
        createdAt: new Date(),
        updatedAt: new Date(),
        category: { name: 'Finance Policies' },
        versions: [{ versionNumber: '1.0', fileUrl: 'https://storage.nexus-ai.io/docs/q4-policy.pdf' }],
      };

      const mockSource = {
        id: 'ks-1',
        organizationId: orgId,
        name: 'Q4 Financial Disclosure & Policy',
        sourceType: AiSourceType.POLICY,
        sourceRefId: docId,
        collectionName: 'policies',
        syncStatus: AiSyncStatus.SYNCED,
        totalChunks: 1,
        totalTokens: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockJob = {
        id: 'job-1',
        organizationId: orgId,
        sourceId: 'ks-1',
        status: AiIngestionStatus.COMPLETED,
        totalChunks: 1,
        processedChunks: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prisma.document, 'findFirst').mockResolvedValue(mockDoc as any);
      jest.spyOn(prisma.aiKnowledgeSource, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.aiKnowledgeSource, 'create').mockResolvedValue(mockSource as any);
      jest.spyOn(prisma.aiKnowledgeSource, 'update').mockResolvedValue(mockSource as any);
      jest.spyOn(prisma.aiDocumentChunk, 'createMany').mockResolvedValue({ count: 1 });
      jest.spyOn(prisma.aiIngestionJob, 'create').mockResolvedValue(mockJob as any);
      jest.spyOn(prisma.aiIngestionJob, 'update').mockResolvedValue(mockJob as any);

      const res = await request(app)
        .post(`/api/v1/ai/ingest/document/${docId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ collection: 'policies' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.source.name).toBe('Q4 Financial Disclosure & Policy');
      expect(res.body.data.chunkCount).toBeGreaterThanOrEqual(1);
    });

    it('should return 404 if document does not exist', async () => {
      const nonExistentDocId = '99999999-9999-9999-9999-999999999999';
      jest.spyOn(prisma.document, 'findFirst').mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/v1/ai/ingest/document/${nonExistentDocId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ collection: 'policies' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('6. POST /api/v1/ai/ingest/reindex', () => {
    it('should reindex all documents in a collection', async () => {
      jest.spyOn(prisma.aiKnowledgeSource, 'findMany').mockResolvedValue([
        {
          id: 'src-1',
          organizationId: orgId,
          name: 'Policy Doc',
          sourceType: AiSourceType.POLICY,
          sourceRefId: 'ref-1',
          collectionName: 'policies',
        } as any,
      ]);
      jest.spyOn(prisma.aiKnowledgeSource, 'count').mockResolvedValue(1);

      jest.spyOn(prisma.aiDocumentChunk, 'findMany').mockResolvedValue([
        {
          id: 'chunk-1',
          knowledgeSourceId: 'src-1',
          chunkIndex: 0,
          content: 'Full reindexed policy content',
          charCount: 29,
          tokenCount: 7,
          vectorId: 'vec-1',
        } as any,
      ]);

      const res = await request(app)
        .post('/api/v1/ai/ingest/reindex')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ collection: 'policies' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.reindexedSources).toBe(1);
      expect(res.body.data.totalChunks).toBe(1);
    });
  });
});

import { prisma } from '../../src/config/database';
import { AiIngestionRepository } from '../../src/modules/ai/ingestion/ai-ingestion.repository';
import { SemanticSearchRepository } from '../../src/modules/ai/semantic-search/semantic-search.repository';
import { AiIngestionService } from '../../src/modules/ai/ingestion/ai-ingestion.service';
import { QdrantRepository } from '../../src/modules/ai/vector-db/qdrant.repository';
import { AiSourceType, AiSyncStatus, AiIngestionStatus } from '../../src/modules/ai/ai-shared/ai.types';

describe('Sprint 12: AI Repositories & Ingestion Service Unit Tests', () => {
  const orgId = '33333333-3333-3333-3333-333333333333';
  const userId = '44444444-4444-4444-4444-444444444444';

  beforeEach(() => {
    jest.clearAllMocks();
    QdrantRepository.clearMemoryStore();
  });

  describe('QdrantRepository', () => {
    it('should upsert points, retrieve count and delete points', async () => {
      const repo = new QdrantRepository();

      const upsertResult = await repo.upsertPoints('policies', [
        {
          id: 'point-1',
          vector: [0.5, 0.5, 0.5],
          payload: {
            organizationId: orgId,
            sourceId: 'src-1',
            chunkId: 'chk-1',
            title: 'Policy 1',
            sourceType: 'POLICY',
            collectionName: 'policies',
            chunkIndex: 0,
            content: 'Content 1',
            createdAt: new Date().toISOString(),
          },
        },
      ]);

      expect(upsertResult.success).toBe(true);
      expect(upsertResult.count).toBe(1);

      const count = await repo.getPointsCount('policies', orgId);
      expect(count).toBe(1);

      await repo.deletePointsBySource('policies', 'src-1', orgId);
      const afterDelete = await repo.getPointsCount('policies', orgId);
      expect(afterDelete).toBe(0);
    });
  });

  describe('AiIngestionRepository', () => {
    const repo = new AiIngestionRepository();

    it('should create knowledge source with proper defaults', async () => {
      const mockCreated = {
        id: 'source-1',
        organizationId: orgId,
        name: 'Employee Policy',
        sourceType: AiSourceType.POLICY,
        sourceRefId: 'doc-123',
        collectionName: 'policies',
        syncStatus: AiSyncStatus.PENDING,
        metadata: null,
        totalChunks: 0,
        totalTokens: 0,
        lastSyncedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prisma.aiKnowledgeSource, 'create').mockResolvedValue(mockCreated as any);

      const result = await repo.createKnowledgeSource(orgId, {
        name: 'Employee Policy',
        sourceType: AiSourceType.POLICY,
        sourceRefId: 'doc-123',
        collectionName: 'policies',
      });

      expect(result.id).toBe('source-1');
      expect(result.sourceType).toBe(AiSourceType.POLICY);
    });

    it('should create chunks in batch', async () => {
      jest.spyOn(prisma.aiDocumentChunk, 'createMany').mockResolvedValue({ count: 2 });

      const count = await repo.createChunks('source-1', [
        { chunkIndex: 0, content: 'Chunk 1', charCount: 7, tokenCount: 2, vectorId: 'vec-1' },
        { chunkIndex: 1, content: 'Chunk 2', charCount: 7, tokenCount: 2, vectorId: 'vec-2' },
      ]);

      expect(count).toBe(2);
    });

    it('should create and update ingestion jobs', async () => {
      const mockJob = {
        id: 'job-1',
        organizationId: orgId,
        sourceId: 'source-1',
        status: AiIngestionStatus.PROCESSING,
        totalChunks: 5,
        processedChunks: 0,
        errorDetails: null,
        startedAt: new Date(),
        completedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prisma.aiIngestionJob, 'create').mockResolvedValue(mockJob as any);
      jest.spyOn(prisma.aiIngestionJob, 'update').mockResolvedValue({
        ...mockJob,
        status: AiIngestionStatus.COMPLETED,
        processedChunks: 5,
        completedAt: new Date(),
      } as any);

      const job = await repo.createIngestionJob(orgId, 'source-1', 5);
      expect(job.id).toBe('job-1');

      const updated = await repo.updateIngestionJob(job.id, {
        status: AiIngestionStatus.COMPLETED,
        processedChunks: 5,
      });

      expect(updated.status).toBe(AiIngestionStatus.COMPLETED);
    });

    it('should find and delete knowledge sources', async () => {
      jest.spyOn(prisma.aiKnowledgeSource, 'findFirst').mockResolvedValue({ id: 'src-1' } as any);
      jest.spyOn(prisma.aiKnowledgeSource, 'deleteMany').mockResolvedValue({ count: 1 });

      const found = await repo.findKnowledgeSourceById(orgId, 'src-1');
      expect(found?.id).toBe('src-1');

      const deleted = await repo.deleteKnowledgeSource(orgId, 'src-1');
      expect(deleted).toBe(true);
    });

    it('should find chunks and create embeddings', async () => {
      jest.spyOn(prisma.aiDocumentChunk, 'findUnique').mockResolvedValue({ id: 'chk-1' } as any);
      jest.spyOn(prisma.aiEmbedding, 'create').mockResolvedValue({ id: 'emb-1', vectorId: 'vec-1' } as any);

      const chunk = await repo.findChunkById('chk-1');
      expect(chunk?.id).toBe('chk-1');

      const embedding = await repo.createEmbedding({
        chunkId: 'chk-1',
        vectorId: 'vec-1',
        modelName: 'nomic-embed-text',
        dimensions: 768,
      });
      expect(embedding.id).toBe('emb-1');
    });
  });

  describe('SemanticSearchRepository', () => {
    const repo = new SemanticSearchRepository();

    it('should log semantic search query with results', async () => {
      const mockQuery = {
        id: 'query-1',
        organizationId: orgId,
        userId,
        queryText: 'leave policy rules',
        topK: 5,
        scoreThreshold: 0.7,
        targetCollection: 'policies',
        latencyMs: 42,
        filterMetadata: null,
        createdAt: new Date(),
        results: [
          {
            id: 'res-1',
            queryId: 'query-1',
            chunkId: 'chk-1',
            vectorScore: 0.89,
            rankOrder: 1,
            createdAt: new Date(),
          },
        ],
      };

      jest.spyOn(prisma.aiSemanticQuery, 'create').mockResolvedValue(mockQuery as any);

      const saved = await repo.logSearchQuery({
        organizationId: orgId,
        userId,
        queryText: 'leave policy rules',
        topK: 5,
        scoreThreshold: 0.7,
        targetCollection: 'policies',
        latencyMs: 42,
        results: [{ chunkId: 'chk-1', vectorScore: 0.89, rankOrder: 1 }],
      });

      expect(saved.id).toBe('query-1');
      expect((saved as any).results).toHaveLength(1);
    });

    it('should get search history for organization', async () => {
      jest.spyOn(prisma.aiSemanticQuery, 'findMany').mockResolvedValue([
        {
          id: 'query-1',
          organizationId: orgId,
          userId,
          queryText: 'leave policy rules',
          createdAt: new Date(),
        } as any,
      ]);

      const history = await repo.getSearchHistory(orgId, userId);
      expect(history).toHaveLength(1);
      expect(history[0].id).toBe('query-1');
    });
  });

  describe('AiIngestionService', () => {
    it('should ingest raw content into Qdrant and DB', async () => {
      const mockSource = {
        id: 'source-100',
        organizationId: orgId,
        name: 'IT Security Guidelines',
        sourceType: AiSourceType.CUSTOM,
        sourceRefId: 'raw-1',
        collectionName: 'knowledge',
        syncStatus: AiSyncStatus.SYNCED,
        totalChunks: 1,
        totalTokens: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockJob = {
        id: 'job-100',
        organizationId: orgId,
        sourceId: 'source-100',
        status: AiIngestionStatus.COMPLETED,
        totalChunks: 1,
        processedChunks: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prisma.aiKnowledgeSource, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.aiKnowledgeSource, 'create').mockResolvedValue(mockSource as any);
      jest.spyOn(prisma.aiKnowledgeSource, 'update').mockResolvedValue(mockSource as any);
      jest.spyOn(prisma.aiDocumentChunk, 'createMany').mockResolvedValue({ count: 1 });
      jest.spyOn(prisma.aiIngestionJob, 'create').mockResolvedValue(mockJob as any);
      jest.spyOn(prisma.aiIngestionJob, 'update').mockResolvedValue(mockJob as any);

      const service = new AiIngestionService();
      const result = await service.ingestRawContent(orgId, {
        title: 'IT Security Guidelines',
        content: 'Password must be at least 12 characters with multi-factor authentication.',
        collectionName: 'knowledge',
      });

      expect(result.source.name).toBe('IT Security Guidelines');
      expect(result.job.status).toBe(AiIngestionStatus.COMPLETED);
      expect(result.chunkCount).toBeGreaterThanOrEqual(1);
    });
  });
});

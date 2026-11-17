import { OllamaService } from '../../src/modules/ai/embeddings/ollama.service';
import { EmbeddingService } from '../../src/modules/ai/embeddings/embedding.service';
import { QdrantService } from '../../src/modules/ai/vector-db/qdrant.service';
import { CollectionService } from '../../src/modules/ai/vector-db/collection.service';
import { VectorSearchService } from '../../src/modules/ai/vector-db/vector-search.service';
import { QdrantRepository } from '../../src/modules/ai/vector-db/qdrant.repository';
import { ContextBuilderService } from '../../src/modules/ai/retrieval/context-builder.service';
import { RagPipelineService } from '../../src/modules/ai/rag/rag-pipeline.service';
import { QDRANT_COLLECTIONS } from '../../src/modules/ai/ai-shared/ai.constants';

jest.setTimeout(30000);

describe('Sprint 12: AI Services Unit Tests', () => {
  describe('OllamaService', () => {
    it('should initialize with base URL', () => {
      const service = new OllamaService('http://localhost:11434');
      expect(service.getBaseUrl()).toBe('http://localhost:11434');
    });

    it('should gracefully handle health check when Ollama is offline or online', async () => {
      const service = new OllamaService('http://127.0.0.1:9999'); // Non-existent port
      const health = await service.checkHealth();
      expect(health.isHealthy).toBe(false);
      expect(health.models).toEqual([]);
    });

    it('should check model availability gracefully', async () => {
      const service = new OllamaService('http://127.0.0.1:9999');
      const available = await service.isModelAvailable('qwen2.5:7b');
      expect(available).toBe(false);
    });

    it('should generate embeddings via Ollama REST API when available', async () => {
      const service = new OllamaService();
      jest.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => ({ embedding: new Array(768).fill(0.05) }),
      } as any);

      const vec = await service.generateEmbedding('Test prompt', 'nomic-embed-text');
      expect(vec).toHaveLength(768);
    });

    it('should perform chat completion via Ollama REST API when available', async () => {
      const service = new OllamaService();
      jest.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: { role: 'assistant', content: 'Here is the answer.' },
          total_duration: 1000,
        }),
      } as any);

      const res = await service.chatCompletion(
        [{ role: 'user', content: 'Hello' }],
        'qwen2.5:7b'
      );
      expect(res.message.content).toBe('Here is the answer.');
    });
  });

  describe('EmbeddingService', () => {
    it('should generate valid embedding with deterministic fallback', async () => {
      const service = new EmbeddingService();
      const result = await service.generateEmbedding('Employee handbook guidelines');

      expect(result.vector).toBeDefined();
      expect(result.vector.length).toBe(768);
      expect(result.dimensions).toBe(768);
      expect(service.validateEmbedding(result.vector, 768)).toBe(true);
    });

    it('should cache embeddings for identical inputs', async () => {
      const service = new EmbeddingService();
      service.clearCache();

      const text = 'NEXUS AI Enterprise Vector Platform';
      const first = await service.generateEmbedding(text);
      expect(first.cached).toBe(false);
      expect(service.getCacheSize()).toBe(1);

      const second = await service.generateEmbedding(text);
      expect(second.cached).toBe(true);
      expect(second.vector).toEqual(first.vector);
    });

    it('should throw error for empty text', async () => {
      const service = new EmbeddingService();
      await expect(service.generateEmbedding('   ')).rejects.toThrow('Cannot generate embedding for empty text');
    });

    it('should generate batch embeddings', async () => {
      const service = new EmbeddingService();
      const texts = ['First document chunk', 'Second document chunk'];
      const batch = await service.generateBatchEmbeddings(texts);

      expect(batch.embeddings).toHaveLength(2);
      expect(batch.dimensions).toBe(768);
    });
  });

  describe('QdrantService & CollectionService', () => {
    it('should check Qdrant connection status', async () => {
      const qdrant = new QdrantService('http://localhost:6333');
      const status = await qdrant.checkConnection();
      expect(status.url).toBe('http://localhost:6333');
    });

    it('should provide list of 8 supported collections', () => {
      const colService = new CollectionService();
      const cols = colService.getSupportedCollections();
      expect(cols).toEqual(QDRANT_COLLECTIONS);
      expect(cols).toHaveLength(8);
      expect(cols).toContain('employees');
      expect(cols).toContain('documents');
      expect(cols).toContain('policies');
      expect(cols).toContain('recruitment');
      expect(cols).toContain('learning');
      expect(cols).toContain('performance');
      expect(cols).toContain('engagement');
      expect(cols).toContain('knowledge');
    });

    it('should list collections summary', async () => {
      const colService = new CollectionService();
      const summary = await colService.listCollections();
      expect(summary).toHaveLength(8);
      expect(summary[0].dimensions).toBe(768);
    });

    it('should initialize all 8 collections', async () => {
      const colService = new CollectionService();
      const result = await colService.initializeAllCollections(768);
      expect(result.initialized.length + result.failed.length).toBe(8);
    });
  });

  describe('VectorSearchService & Tenant Isolation', () => {
    const orgA = '11111111-1111-1111-1111-111111111111';
    const orgB = '22222222-2222-2222-2222-222222222222';

    beforeEach(() => {
      QdrantRepository.clearMemoryStore();
    });

    it('should throw error if organizationId is missing', async () => {
      const searchService = new VectorSearchService();
      await expect(
        searchService.searchCollection({
          collectionName: 'documents',
          vector: [0.1, 0.2],
          organizationId: '',
        })
      ).rejects.toThrow('Tenant isolation violation');
    });

    it('should strictly isolate vectors by organizationId', async () => {
      const repo = new QdrantRepository();
      const searchService = new VectorSearchService(repo);

      // Upsert point for Org A
      await repo.upsertPoints('documents', [
        {
          id: 'point-org-a',
          vector: [1, 0, 0],
          payload: {
            organizationId: orgA,
            sourceId: 'src-1',
            chunkId: 'chk-1',
            title: 'Confidential Strategy Org A',
            sourceType: 'DOCUMENT',
            collectionName: 'documents',
            chunkIndex: 0,
            content: 'Org A confidential revenue targets.',
            createdAt: new Date().toISOString(),
          },
        },
      ]);

      // Upsert point for Org B
      await repo.upsertPoints('documents', [
        {
          id: 'point-org-b',
          vector: [1, 0, 0],
          payload: {
            organizationId: orgB,
            sourceId: 'src-2',
            chunkId: 'chk-2',
            title: 'Public Note Org B',
            sourceType: 'DOCUMENT',
            collectionName: 'documents',
            chunkIndex: 0,
            content: 'Org B general info.',
            createdAt: new Date().toISOString(),
          },
        },
      ]);

      // Search as Org A
      const resultsA = await searchService.searchCollection({
        collectionName: 'documents',
        vector: [1, 0, 0],
        organizationId: orgA,
        topK: 10,
        scoreThreshold: 0,
      });

      expect(resultsA).toHaveLength(1);
      expect(resultsA[0].payload.organizationId).toBe(orgA);
      expect(resultsA[0].payload.title).toBe('Confidential Strategy Org A');

      // Search as Org B
      const resultsB = await searchService.searchCollection({
        collectionName: 'documents',
        vector: [1, 0, 0],
        organizationId: orgB,
        topK: 10,
        scoreThreshold: 0,
      });

      expect(resultsB).toHaveLength(1);
      expect(resultsB[0].payload.organizationId).toBe(orgB);
      expect(resultsB[0].payload.title).toBe('Public Note Org B');
    });
  });

  describe('ContextBuilderService & RagPipelineService', () => {
    it('should build context with token limits and deduplication', () => {
      const builder = new ContextBuilderService();
      const items = [
        {
          id: '1',
          score: 0.9,
          payload: {
            organizationId: 'org-1',
            sourceId: 'doc-1',
            chunkId: 'chk-1',
            title: 'Policy A',
            sourceType: 'POLICY',
            collectionName: 'policies',
            chunkIndex: 0,
            content: 'Short content 1',
            createdAt: new Date().toISOString(),
          },
        },
        {
          id: '2',
          score: 0.85,
          payload: {
            organizationId: 'org-1',
            sourceId: 'doc-1',
            chunkId: 'chk-1', // duplicate source & chunk index
            title: 'Policy A',
            sourceType: 'POLICY',
            collectionName: 'policies',
            chunkIndex: 0,
            content: 'Short content 1 duplicate',
            createdAt: new Date().toISOString(),
          },
        },
      ];

      const context = builder.buildContextFromSearchResults(items, 1000);
      expect(context.items).toHaveLength(1);
      expect(context.sourceCount).toBe(1);
      expect(context.formattedContext).toContain('[Source 1: Policy A (Chunk #0)]');
    });

    it('should construct complete RAG payload ready for LLM prompt', async () => {
      const pipeline = new RagPipelineService();
      const payload = await pipeline.constructRagPayload({
        query: 'What are the travel allowance limits?',
        organizationId: 'org-test',
        targetCollections: ['policies'],
      });

      expect(payload.userPrompt).toBe('What are the travel allowance limits?');
      expect(payload.model).toBe('qwen2.5:7b');
      expect(payload.assembledPayload.messages).toHaveLength(2);
      expect(payload.assembledPayload.messages[0].role).toBe('system');
      expect(payload.assembledPayload.messages[1].role).toBe('user');
    });
  });
});

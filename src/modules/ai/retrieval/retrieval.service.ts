import { VectorSearchService } from '../vector-db/vector-search.service';
import { EmbeddingService } from '../embeddings/embedding.service';
import { CitationFormatterEngine } from '../ai-engines/citation-formatter.engine';
import { SearchCitation, VectorSearchResultItem } from '../ai-shared/ai.types';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';

export class RetrievalService {
  private readonly vectorSearchService: VectorSearchService;
  private readonly embeddingService: EmbeddingService;

  constructor(
    vectorSearchService?: VectorSearchService,
    embeddingService?: EmbeddingService
  ) {
    this.vectorSearchService = vectorSearchService ?? new VectorSearchService();
    this.embeddingService = embeddingService ?? new EmbeddingService();
  }

  public async retrieveRelevantChunks(
    organizationId: string,
    query: string,
    options?: {
      targetCollections?: string[];
      topK?: number;
      scoreThreshold?: number;
    }
  ): Promise<SearchCitation[]> {
    const topK = options?.topK ?? AI_CONSTANTS.DEFAULT_TOP_K;
    const scoreThreshold = options?.scoreThreshold ?? AI_CONSTANTS.DEFAULT_SCORE_THRESHOLD;
    const targetCollections = options?.targetCollections && options.targetCollections.length > 0
      ? options.targetCollections
      : ['documents', 'policies', 'knowledge'];

    // 1. Generate query embedding
    const queryEmbedding = await this.embeddingService.generateEmbedding(query);

    // 2. Search across target collections with organization tenant filter
    const rawResults: VectorSearchResultItem[] = await this.vectorSearchService.searchMultiCollections(
      targetCollections,
      queryEmbedding.vector,
      organizationId,
      topK,
      scoreThreshold
    );

    // 3. Transform to citations
    return rawResults.map((item) => {
      const payload = item.payload;
      return {
        chunkId: item.id,
        sourceId: payload.sourceId,
        sourceType: payload.sourceType,
        title: payload.title,
        chunkIndex: payload.chunkIndex,
        score: Math.round(item.score * 1000) / 1000,
        documentId: payload.documentId,
        snippet: CitationFormatterEngine.createExcerpt(payload.content, 250),
      };
    });
  }
}

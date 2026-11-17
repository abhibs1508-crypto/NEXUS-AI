import { RetrievalService } from '../retrieval/retrieval.service';
import { SemanticSearchRepository } from './semantic-search.repository';
import { SemanticSearchDto, SemanticSearchResultDto } from '../ai-shared/ai.types';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';
import { logger } from '../../../core/logger/logger';

export class SemanticSearchService {
  private readonly retrievalService: RetrievalService;
  private readonly searchRepo: SemanticSearchRepository;

  constructor(
    retrievalService?: RetrievalService,
    searchRepo?: SemanticSearchRepository
  ) {
    this.retrievalService = retrievalService ?? new RetrievalService();
    this.searchRepo = searchRepo ?? new SemanticSearchRepository();
  }

  public async search(
    organizationId: string,
    userId: string,
    dto: SemanticSearchDto
  ): Promise<SemanticSearchResultDto> {
    const startTime = Date.now();
    const query = dto.query.trim();
    const topK = dto.topK ?? AI_CONSTANTS.DEFAULT_TOP_K;
    const scoreThreshold = dto.scoreThreshold ?? AI_CONSTANTS.DEFAULT_SCORE_THRESHOLD;
    const targetCollections = dto.collection ? [dto.collection] : ['documents', 'policies', 'knowledge'];

    // Retrieve relevant chunks
    const citations = await this.retrievalService.retrieveRelevantChunks(
      organizationId,
      query,
      {
        targetCollections,
        topK,
        scoreThreshold,
      }
    );

    const latencyMs = Date.now() - startTime;

    // Log query asynchronously (fire-and-forget or awaited without blocking)
    try {
      await this.searchRepo.logSearchQuery({
        organizationId,
        userId,
        queryText: query,
        topK,
        scoreThreshold,
        targetCollection: dto.collection,
        latencyMs,
        filterMetadata: dto.filterMetadata,
        results: citations.map((c, idx) => ({
          chunkId: c.chunkId,
          vectorScore: c.score,
          rankOrder: idx + 1,
        })),
      });
    } catch (err) {
      logger.warn(`Failed logging semantic search query: ${(err as Error).message}`);
    }

    return {
      query,
      totalHits: citations.length,
      latencyMs,
      results: citations,
    };
  }

  public async getSearchHistory(organizationId: string, userId?: string, limit = 20) {
    return this.searchRepo.getSearchHistory(organizationId, userId, limit);
  }
}

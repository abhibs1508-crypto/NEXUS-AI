import { QdrantRepository } from './qdrant.repository';
import { VectorSearchParams, VectorSearchResultItem } from '../ai-shared/ai.types';
import { SimilarityEngine } from '../ai-engines/similarity.engine';
import { AI_CONSTANTS } from '../ai-shared/ai.constants';

export class VectorSearchService {
  private readonly qdrantRepo: QdrantRepository;

  constructor(qdrantRepo?: QdrantRepository) {
    this.qdrantRepo = qdrantRepo ?? new QdrantRepository();
  }

  public async searchCollection(params: VectorSearchParams): Promise<VectorSearchResultItem[]> {
    if (!params.organizationId) {
      throw new Error('Tenant isolation violation: organizationId is required for vector search');
    }
    return this.qdrantRepo.searchPoints(params);
  }

  public async searchMultiCollections(
    collections: string[],
    vector: number[],
    organizationId: string,
    topK: number = AI_CONSTANTS.DEFAULT_TOP_K,
    scoreThreshold: number = AI_CONSTANTS.DEFAULT_SCORE_THRESHOLD
  ): Promise<VectorSearchResultItem[]> {
    if (!organizationId) {
      throw new Error('Tenant isolation violation: organizationId is required for vector search');
    }

    const allResults: VectorSearchResultItem[] = [];

    for (const collectionName of collections) {
      const results = await this.qdrantRepo.searchPoints({
        collectionName,
        vector,
        organizationId,
        topK,
        scoreThreshold,
      });
      allResults.push(...results);
    }

    return SimilarityEngine.rankByScore(allResults, topK, scoreThreshold);
  }
}

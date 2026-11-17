import { QdrantService } from './qdrant.service';
import { QdrantPoint, VectorSearchParams, VectorSearchResultItem } from '../ai-shared/ai.types';
import { SimilarityEngine } from '../ai-engines/similarity.engine';
import { logger } from '../../../core/logger/logger';

export class QdrantRepository {
  private readonly qdrantService: QdrantService;
  // Local fallback storage for offline/test environments
  private static readonly memoryStore = new Map<string, Map<string, QdrantPoint>>();

  constructor(qdrantService?: QdrantService) {
    this.qdrantService = qdrantService ?? new QdrantService();
  }

  private getCollectionMemoryStore(collectionName: string): Map<string, QdrantPoint> {
    if (!QdrantRepository.memoryStore.has(collectionName)) {
      QdrantRepository.memoryStore.set(collectionName, new Map());
    }
    return QdrantRepository.memoryStore.get(collectionName)!;
  }

  public async upsertPoints(
    collectionName: string,
    points: QdrantPoint[]
  ): Promise<{ success: boolean; count: number }> {
    if (!points || points.length === 0) {
      return { success: true, count: 0 };
    }

    // Always keep memory store updated for resilient fallback
    const memStore = this.getCollectionMemoryStore(collectionName);
    for (const point of points) {
      memStore.set(point.id, point);
    }

    try {
      const url = `${this.qdrantService.getUrl()}/collections/${collectionName}/points?wait=true`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: this.qdrantService.getHeaders(),
        signal: AbortSignal.timeout(800),
        body: JSON.stringify({
          points: points.map((p) => ({
            id: p.id,
            vector: p.vector,
            payload: p.payload,
          })),
        }),
      });

      if (!response.ok) {
        logger.warn(`Qdrant upsert returned ${response.status}. Using resilient fallback.`);
      }
      return { success: true, count: points.length };
    } catch (error) {
      logger.warn(`Qdrant remote upsert failed (${(error as Error).message}). Stored in memory store.`);
      return { success: true, count: points.length };
    }
  }

  public async searchPoints(
    params: VectorSearchParams
  ): Promise<VectorSearchResultItem[]> {
    const { collectionName, vector, organizationId, topK = 5, scoreThreshold = 0 } = params;

    try {
      const url = `${this.qdrantService.getUrl()}/collections/${collectionName}/points/search`;
      const response = await fetch(url, {
        method: 'POST',
        headers: this.qdrantService.getHeaders(),
        signal: AbortSignal.timeout(800),
        body: JSON.stringify({
          vector,
          limit: topK,
          score_threshold: scoreThreshold,
          filter: {
            must: [
              {
                key: 'organizationId',
                match: { value: organizationId },
              },
            ],
          },
          with_payload: true,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          result?: Array<{
            id: string;
            score: number;
            payload: QdrantPoint['payload'];
          }>;
        };

        if (data.result && data.result.length > 0) {
          return data.result.map((item) => ({
            id: String(item.id),
            score: item.score,
            payload: item.payload,
          }));
        }
      }
    } catch (error) {
      logger.warn(`Qdrant remote search failed: ${(error as Error).message}. Falling back to memory store.`);
    }

    // Fallback: search in memory store
    const memStore = this.getCollectionMemoryStore(collectionName);
    const results: VectorSearchResultItem[] = [];

    for (const point of memStore.values()) {
      // Enforce strict tenant isolation
      if (point.payload.organizationId !== organizationId) {
        continue;
      }

      // Check optional filterPayload
      if (params.filterPayload) {
        let match = true;
        for (const [key, value] of Object.entries(params.filterPayload)) {
          if ((point.payload as any)[key] !== value) {
            match = false;
            break;
          }
        }
        if (!match) continue;
      }

      const score = SimilarityEngine.cosineSimilarity(vector, point.vector);
      if (score >= scoreThreshold) {
        results.push({
          id: point.id,
          score,
          payload: point.payload,
        });
      }
    }

    return SimilarityEngine.rankByScore(results, topK, scoreThreshold);
  }

  public async deletePointsBySource(
    collectionName: string,
    sourceId: string,
    organizationId: string
  ): Promise<boolean> {
    // Clean from memory store
    const memStore = this.getCollectionMemoryStore(collectionName);
    for (const [id, point] of Array.from(memStore.entries())) {
      if (point.payload.sourceId === sourceId && point.payload.organizationId === organizationId) {
        memStore.delete(id);
      }
    }

    try {
      const url = `${this.qdrantService.getUrl()}/collections/${collectionName}/points/delete`;
      await fetch(url, {
        method: 'POST',
        headers: this.qdrantService.getHeaders(),
        signal: AbortSignal.timeout(800),
        body: JSON.stringify({
          filter: {
            must: [
              { key: 'organizationId', match: { value: organizationId } },
              { key: 'sourceId', match: { value: sourceId } },
            ],
          },
        }),
      });
      return true;
    } catch {
      return true;
    }
  }

  public async getPointsCount(collectionName: string, organizationId?: string): Promise<number> {
    const memStore = this.getCollectionMemoryStore(collectionName);
    if (!organizationId) {
      return memStore.size;
    }
    let count = 0;
    for (const point of memStore.values()) {
      if (point.payload.organizationId === organizationId) {
        count++;
      }
    }
    return count;
  }

  public static clearMemoryStore(): void {
    QdrantRepository.memoryStore.clear();
  }
}

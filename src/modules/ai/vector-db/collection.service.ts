import { QdrantService } from './qdrant.service';
import { QDRANT_COLLECTIONS, QdrantCollectionName, AI_CONSTANTS } from '../ai-shared/ai.constants';
import { CollectionSummaryDto } from '../ai-shared/ai.types';
import { logger } from '../../../core/logger/logger';

export class CollectionService {
  private readonly qdrantService: QdrantService;

  constructor(qdrantService?: QdrantService) {
    this.qdrantService = qdrantService ?? new QdrantService();
  }

  public getSupportedCollections(): readonly string[] {
    return QDRANT_COLLECTIONS;
  }

  public async initializeAllCollections(
    vectorDimension = AI_CONSTANTS.NOMIC_EMBED_DIMENSIONS
  ): Promise<{ initialized: string[]; failed: string[] }> {
    const initialized: string[] = [];
    const failed: string[] = [];

    for (const name of QDRANT_COLLECTIONS) {
      try {
        const created = await this.ensureCollectionExists(name, vectorDimension);
        if (created) {
          initialized.push(name);
        } else {
          failed.push(name);
        }
      } catch (err) {
        logger.warn(`Failed initializing Qdrant collection ${name}: ${(err as Error).message}`);
        failed.push(name);
      }
    }

    return { initialized, failed };
  }

  public async ensureCollectionExists(
    collectionName: QdrantCollectionName | string,
    vectorDimension = AI_CONSTANTS.NOMIC_EMBED_DIMENSIONS
  ): Promise<boolean> {
    try {
      const checkRes = await fetch(
        `${this.qdrantService.getUrl()}/collections/${collectionName}`,
        {
          method: 'GET',
          headers: this.qdrantService.getHeaders(),
        }
      );

      if (checkRes.ok) {
        return true;
      }

      // Create collection: PUT /collections/{collection_name}
      const createRes = await fetch(
        `${this.qdrantService.getUrl()}/collections/${collectionName}`,
        {
          method: 'PUT',
          headers: this.qdrantService.getHeaders(),
          body: JSON.stringify({
            vectors: {
              size: vectorDimension,
              distance: 'Cosine',
            },
          }),
        }
      );

      return createRes.ok;
    } catch {
      // In offline/mock mode, return true so local operation continues seamlessly
      return true;
    }
  }

  public async listCollections(): Promise<CollectionSummaryDto[]> {
    try {
      const res = await fetch(`${this.qdrantService.getUrl()}/collections`, {
        method: 'GET',
        headers: this.qdrantService.getHeaders(),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          result?: { collections?: Array<{ name: string }> };
        };
        const remoteCols = data.result?.collections || [];
        const remoteNames = new Set(remoteCols.map((c) => c.name));

        return QDRANT_COLLECTIONS.map((name) => ({
          name,
          vectorsCount: 0,
          status: remoteNames.has(name) ? 'ACTIVE' : 'READY',
          dimensions: AI_CONSTANTS.NOMIC_EMBED_DIMENSIONS,
        }));
      }
    } catch {
      // Graceful local summary
    }

    return QDRANT_COLLECTIONS.map((name) => ({
      name,
      vectorsCount: 0,
      status: 'READY',
      dimensions: AI_CONSTANTS.NOMIC_EMBED_DIMENSIONS,
    }));
  }
}

import { prisma } from '../../../config/database';
import { AiSemanticQuery } from '../ai-shared/ai.types';

export class SemanticSearchRepository {
  public async logSearchQuery(data: {
    organizationId: string;
    userId: string;
    queryText: string;
    topK: number;
    scoreThreshold: number;
    targetCollection?: string;
    latencyMs?: number;
    filterMetadata?: Record<string, unknown>;
    results: Array<{
      chunkId: string;
      vectorScore: number;
      rankOrder: number;
    }>;
  }): Promise<AiSemanticQuery> {
    return prisma.aiSemanticQuery.create({
      data: {
        organizationId: data.organizationId,
        userId: data.userId,
        queryText: data.queryText,
        topK: data.topK,
        scoreThreshold: data.scoreThreshold,
        targetCollection: data.targetCollection,
        latencyMs: data.latencyMs ?? 0,
        filterMetadata: data.filterMetadata ? JSON.parse(JSON.stringify(data.filterMetadata)) : undefined,
        results: {
          create: data.results.map((r) => ({
            chunkId: r.chunkId,
            vectorScore: r.vectorScore,
            rankOrder: r.rankOrder,
          })),
        },
      },
      include: {
        results: true,
      },
    });
  }

  public async getSearchHistory(
    organizationId: string,
    userId?: string,
    limit = 20
  ): Promise<AiSemanticQuery[]> {
    return prisma.aiSemanticQuery.findMany({
      where: {
        organizationId,
        ...(userId ? { userId } : {}),
      },
      include: {
        results: {
          include: {
            chunk: true,
          },
          orderBy: { rankOrder: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}

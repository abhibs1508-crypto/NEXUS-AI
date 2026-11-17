import { prisma } from '../../../config/database';
import {
  AiKnowledgeSource,
  AiDocumentChunk,
  AiEmbedding,
  AiIngestionJob,
  AiSourceType,
  AiSyncStatus,
  AiIngestionStatus,
  CreateKnowledgeSourceDto,
} from '../ai-shared/ai.types';

export class AiIngestionRepository {
  public async createKnowledgeSource(
    organizationId: string,
    dto: CreateKnowledgeSourceDto
  ): Promise<AiKnowledgeSource> {
    return prisma.aiKnowledgeSource.create({
      data: {
        organizationId,
        name: dto.name,
        sourceType: dto.sourceType,
        sourceRefId: dto.sourceRefId,
        collectionName: dto.collectionName ?? 'documents',
        syncStatus: AiSyncStatus.PENDING,
        metadata: dto.metadata ? JSON.parse(JSON.stringify(dto.metadata)) : undefined,
      },
    });
  }

  public async findKnowledgeSourceById(
    organizationId: string,
    id: string
  ): Promise<AiKnowledgeSource | null> {
    return prisma.aiKnowledgeSource.findFirst({
      where: { id, organizationId },
    });
  }

  public async findKnowledgeSourceByRefId(
    organizationId: string,
    sourceRefId: string,
    sourceType?: AiSourceType
  ): Promise<AiKnowledgeSource | null> {
    return prisma.aiKnowledgeSource.findFirst({
      where: {
        organizationId,
        sourceRefId,
        ...(sourceType ? { sourceType } : {}),
      },
    });
  }

  public async listKnowledgeSources(
    organizationId: string,
    filter?: {
      sourceType?: AiSourceType;
      syncStatus?: AiSyncStatus;
      collectionName?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ sources: AiKnowledgeSource[]; total: number }> {
    const where: any = { organizationId };
    if (filter?.sourceType) where.sourceType = filter.sourceType;
    if (filter?.syncStatus) where.syncStatus = filter.syncStatus;
    if (filter?.collectionName) where.collectionName = filter.collectionName;

    const [sources, total] = await Promise.all([
      prisma.aiKnowledgeSource.findMany({
        where,
        take: filter?.limit ?? 50,
        skip: filter?.offset ?? 0,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.aiKnowledgeSource.count({ where }),
    ]);

    return { sources, total };
  }

  public async updateKnowledgeSource(
    _organizationId: string,
    id: string,
    data: {
      syncStatus?: AiSyncStatus;
      totalChunks?: number;
      totalTokens?: number;
      lastSyncedAt?: Date;
      metadata?: Record<string, unknown>;
    }
  ): Promise<AiKnowledgeSource> {
    return prisma.aiKnowledgeSource.update({
      where: { id },
      data: {
        ...data,
        metadata: data.metadata ? JSON.parse(JSON.stringify(data.metadata)) : undefined,
      },
    });
  }

  public async deleteKnowledgeSource(organizationId: string, id: string): Promise<boolean> {
    const result = await prisma.aiKnowledgeSource.deleteMany({
      where: { id, organizationId },
    });
    return result.count > 0;
  }

  public async createChunks(
    knowledgeSourceId: string,
    chunks: Array<{
      chunkIndex: number;
      content: string;
      charCount: number;
      tokenCount: number;
      vectorId?: string;
      metadata?: Record<string, unknown>;
    }>
  ): Promise<number> {
    const created = await prisma.aiDocumentChunk.createMany({
      data: chunks.map((c) => ({
        knowledgeSourceId,
        chunkIndex: c.chunkIndex,
        content: c.content,
        charCount: c.charCount,
        tokenCount: c.tokenCount,
        vectorId: c.vectorId,
        metadata: c.metadata ? JSON.parse(JSON.stringify(c.metadata)) : undefined,
      })),
      skipDuplicates: true,
    });
    return created.count;
  }

  public async findChunksBySourceId(knowledgeSourceId: string): Promise<AiDocumentChunk[]> {
    return prisma.aiDocumentChunk.findMany({
      where: { knowledgeSourceId },
      orderBy: { chunkIndex: 'asc' },
    });
  }

  public async findChunkById(id: string): Promise<AiDocumentChunk | null> {
    return prisma.aiDocumentChunk.findUnique({
      where: { id },
      include: { knowledgeSource: true },
    });
  }

  public async createEmbedding(data: {
    chunkId: string;
    vectorId: string;
    modelName: string;
    dimensions: number;
  }): Promise<AiEmbedding> {
    return prisma.aiEmbedding.create({
      data,
    });
  }

  public async createIngestionJob(
    organizationId: string,
    sourceId: string,
    totalChunks = 0
  ): Promise<AiIngestionJob> {
    return prisma.aiIngestionJob.create({
      data: {
        organizationId,
        sourceId,
        status: AiIngestionStatus.PROCESSING,
        totalChunks,
        startedAt: new Date(),
      },
    });
  }

  public async updateIngestionJob(
    id: string,
    data: {
      status?: AiIngestionStatus;
      processedChunks?: number;
      errorDetails?: string;
      completedAt?: Date;
    }
  ): Promise<AiIngestionJob> {
    return prisma.aiIngestionJob.update({
      where: { id },
      data,
    });
  }

  public async findJobById(organizationId: string, id: string): Promise<AiIngestionJob | null> {
    return prisma.aiIngestionJob.findFirst({
      where: { id, organizationId },
      include: { source: true },
    });
  }
}

import crypto from 'crypto';
import { prisma } from '../../../config/database';
import { NotFoundError } from '../../../core/exceptions/app-error';
import { logger } from '../../../core/logger/logger';
import { AiIngestionRepository } from './ai-ingestion.repository';
import { DocumentChunkingService } from '../chunking/document-chunking.service';
import { EmbeddingService } from '../embeddings/embedding.service';
import { QdrantRepository } from '../vector-db/qdrant.repository';
import { CollectionService } from '../vector-db/collection.service';
import {
  AiSourceType,
  AiSyncStatus,
  AiIngestionStatus,
  AiKnowledgeSource,
  AiIngestionJob,
  IngestRawContentDto,
  QdrantPoint,
} from '../ai-shared/ai.types';

export class AiIngestionService {
  private readonly ingestionRepo: AiIngestionRepository;
  private readonly chunkingService: DocumentChunkingService;
  private readonly embeddingService: EmbeddingService;
  private readonly qdrantRepo: QdrantRepository;
  private readonly collectionService: CollectionService;

  constructor(
    ingestionRepo?: AiIngestionRepository,
    chunkingService?: DocumentChunkingService,
    embeddingService?: EmbeddingService,
    qdrantRepo?: QdrantRepository,
    collectionService?: CollectionService
  ) {
    this.ingestionRepo = ingestionRepo ?? new AiIngestionRepository();
    this.chunkingService = chunkingService ?? new DocumentChunkingService();
    this.embeddingService = embeddingService ?? new EmbeddingService();
    this.qdrantRepo = qdrantRepo ?? new QdrantRepository();
    this.collectionService = collectionService ?? new CollectionService();
  }

  public async ingestRawContent(
    organizationId: string,
    dto: IngestRawContentDto
  ): Promise<{ source: AiKnowledgeSource; job: AiIngestionJob; chunkCount: number }> {
    const collectionName = dto.collectionName ?? 'knowledge';
    await this.collectionService.ensureCollectionExists(collectionName);

    // Create or find knowledge source
    let source = await this.ingestionRepo.findKnowledgeSourceByRefId(
      organizationId,
      dto.sourceRefId ?? dto.title,
      dto.sourceType ?? AiSourceType.CUSTOM
    );

    if (!source) {
      source = await this.ingestionRepo.createKnowledgeSource(organizationId, {
        name: dto.title,
        sourceType: dto.sourceType ?? AiSourceType.CUSTOM,
        sourceRefId: dto.sourceRefId,
        collectionName,
        metadata: dto.metadata,
      });
    }

    // Chunk text
    const chunks = this.chunkingService.chunkRawText(dto.content);
    const totalTokens = chunks.reduce((acc, c) => acc + c.tokenCount, 0);

    const job = await this.ingestionRepo.createIngestionJob(organizationId, source.id, chunks.length);

    try {
      // Clean existing Qdrant points for this source
      await this.qdrantRepo.deletePointsBySource(collectionName, source.id, organizationId);

      // Generate embeddings
      const texts = chunks.map((c) => c.content);
      const batchResult = await this.embeddingService.generateBatchEmbeddings(texts);

      // Prepare chunks & Qdrant points
      const pointsToUpsert: QdrantPoint[] = [];
      const dbChunksToCreate: Array<{
        chunkIndex: number;
        content: string;
        charCount: number;
        tokenCount: number;
        vectorId: string;
        metadata?: Record<string, unknown>;
      }> = [];

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const vector = batchResult.embeddings[i];
        const vectorId = crypto.randomUUID();

        pointsToUpsert.push({
          id: vectorId,
          vector,
          payload: {
            organizationId,
            sourceId: source.id,
            chunkId: vectorId,
            documentId: dto.sourceRefId,
            title: dto.title,
            sourceType: source.sourceType,
            collectionName,
            chunkIndex: chunk.index,
            content: chunk.content,
            metadata: dto.metadata,
            createdAt: new Date().toISOString(),
          },
        });

        dbChunksToCreate.push({
          chunkIndex: chunk.index,
          content: chunk.content,
          charCount: chunk.charCount,
          tokenCount: chunk.tokenCount,
          vectorId,
          metadata: dto.metadata,
        });
      }

      // Upsert to Qdrant
      await this.qdrantRepo.upsertPoints(collectionName, pointsToUpsert);

      // Save chunks to DB
      await this.ingestionRepo.createChunks(source.id, dbChunksToCreate);

      // Update source & job status
      const updatedSource = await this.ingestionRepo.updateKnowledgeSource(organizationId, source.id, {
        syncStatus: AiSyncStatus.SYNCED,
        totalChunks: chunks.length,
        totalTokens,
        lastSyncedAt: new Date(),
      });

      const updatedJob = await this.ingestionRepo.updateIngestionJob(job.id, {
        status: AiIngestionStatus.COMPLETED,
        processedChunks: chunks.length,
        completedAt: new Date(),
      });

      return {
        source: updatedSource,
        job: updatedJob,
        chunkCount: chunks.length,
      };
    } catch (error) {
      logger.error(`Ingestion error for source '${source.id}': ${(error as Error).message}`);
      await this.ingestionRepo.updateKnowledgeSource(organizationId, source.id, {
        syncStatus: AiSyncStatus.FAILED,
      });
      await this.ingestionRepo.updateIngestionJob(job.id, {
        status: AiIngestionStatus.FAILED,
        errorDetails: (error as Error).message,
        completedAt: new Date(),
      });
      throw error;
    }
  }

  public async ingestDocument(
    organizationId: string,
    documentId: string,
    targetCollection = 'documents'
  ): Promise<{ source: AiKnowledgeSource; job: AiIngestionJob; chunkCount: number }> {
    // 1. Fetch document from Sprint 9 DMS
    const doc = await prisma.document.findFirst({
      where: { id: documentId, organizationId },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
        },
        category: true,
      },
    });

    if (!doc) {
      throw new NotFoundError(`Document '${documentId}' not found in organization '${organizationId}'`);
    }

    // 2. Determine content to extract
    // If fileUrl is a string or text, we extract it. In production / demo, if no binary file exists on disk, we construct rich metadata & text
    const textContent = `Title: ${doc.title}\nDocument Number: ${doc.documentNumber}\nClassification: ${doc.classification}\nType: ${doc.documentType}\nCategory: ${doc.category?.name ?? 'General'}\nFile Type: ${doc.fileType}\nFile URL: ${doc.fileUrl}\nCurrent Version: ${doc.currentVersionNumber}\nCreated At: ${doc.createdAt.toISOString()}`;

    // Map doc type to AiSourceType
    let sourceType: AiSourceType = AiSourceType.DOCUMENT;
    const dt = String(doc.documentType);
    if (dt === 'COMPANY_POLICY') {
      sourceType = AiSourceType.POLICY;
    } else if (dt === 'EMPLOYEE_CONTRACT' || dt === 'EMPLOYEE_DOCUMENT') {
      sourceType = AiSourceType.EMPLOYEE;
    }

    return this.ingestRawContent(organizationId, {
      title: doc.title,
      content: textContent,
      sourceType,
      sourceRefId: doc.id,
      collectionName: targetCollection,
      metadata: {
        documentNumber: doc.documentNumber,
        classification: doc.classification,
        fileType: doc.fileType,
        category: doc.category?.name,
      },
    });
  }

  public async reindexCollection(
    organizationId: string,
    collectionName: string
  ): Promise<{ reindexedSources: number; totalChunks: number }> {
    const { sources } = await this.ingestionRepo.listKnowledgeSources(organizationId, {
      collectionName,
      limit: 100,
    });

    let totalChunks = 0;
    for (const source of sources) {
      const chunks = await this.ingestionRepo.findChunksBySourceId(source.id);
      if (chunks.length === 0) continue;

      const pointsToUpsert: QdrantPoint[] = [];
      const texts = chunks.map((c) => c.content);
      const batchResult = await this.embeddingService.generateBatchEmbeddings(texts);

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const vector = batchResult.embeddings[i];
        const vectorId = chunk.vectorId ?? crypto.randomUUID();

        pointsToUpsert.push({
          id: vectorId,
          vector,
          payload: {
            organizationId,
            sourceId: source.id,
            chunkId: chunk.id,
            documentId: source.sourceRefId ?? undefined,
            title: source.name,
            sourceType: source.sourceType,
            collectionName,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            createdAt: new Date().toISOString(),
          },
        });
      }

      await this.qdrantRepo.upsertPoints(collectionName, pointsToUpsert);
      totalChunks += chunks.length;
    }

    return { reindexedSources: sources.length, totalChunks };
  }

  public async getJobStatus(organizationId: string, jobId: string): Promise<AiIngestionJob> {
    const job = await this.ingestionRepo.findJobById(organizationId, jobId);
    if (!job) {
      throw new NotFoundError(`Ingestion job '${jobId}' not found`);
    }
    return job;
  }

  public async listSources(organizationId: string, filter?: any) {
    return this.ingestionRepo.listKnowledgeSources(organizationId, filter);
  }
}

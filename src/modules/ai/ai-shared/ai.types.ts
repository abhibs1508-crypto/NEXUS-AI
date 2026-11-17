import {
  AiSourceType,
  AiSyncStatus,
  AiIngestionStatus,
  AiKnowledgeSource,
  AiDocumentChunk,
  AiEmbedding,
  AiIngestionJob,
  AiSemanticQuery,
  AiSearchResult,
} from '@prisma/client';
import { QdrantCollectionName } from './ai.constants';

export {
  AiSourceType,
  AiSyncStatus,
  AiIngestionStatus,
};

export type {
  AiKnowledgeSource,
  AiDocumentChunk,
  AiEmbedding,
  AiIngestionJob,
  AiSemanticQuery,
  AiSearchResult,
};

export interface ChunkingOptions {
  chunkSize?: number;
  chunkOverlap?: number;
  preserveSentences?: boolean;
}

export interface ChunkResult {
  index: number;
  content: string;
  charCount: number;
  tokenCount: number;
  metadata?: Record<string, unknown>;
}

export interface DocumentExtractionResult {
  text: string;
  metadata: {
    pageCount?: number;
    title?: string;
    author?: string;
    charCount: number;
    mimeType: string;
    fileExtension?: string;
  };
}

export interface EmbeddingResult {
  vector: number[];
  dimensions: number;
  model: string;
  cached?: boolean;
}

export interface BatchEmbeddingResult {
  embeddings: number[][];
  dimensions: number;
  model: string;
  totalTokens?: number;
}

export interface QdrantPointPayload {
  organizationId: string;
  sourceId: string;
  chunkId: string;
  documentId?: string;
  title: string;
  sourceType: string;
  collectionName: string;
  chunkIndex: number;
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface QdrantPoint {
  id: string;
  vector: number[];
  payload: QdrantPointPayload;
}

export interface VectorSearchParams {
  collectionName: QdrantCollectionName | string;
  vector: number[];
  organizationId: string;
  topK?: number;
  scoreThreshold?: number;
  filterPayload?: Record<string, unknown>;
}

export interface VectorSearchResultItem {
  id: string;
  score: number;
  payload: QdrantPointPayload;
}

export interface CreateKnowledgeSourceDto {
  name: string;
  sourceType: AiSourceType;
  sourceRefId?: string;
  collectionName?: string;
  metadata?: Record<string, unknown>;
}

export interface IngestDocumentDto {
  documentId: string;
  collectionName?: QdrantCollectionName | string;
  chunkSize?: number;
  chunkOverlap?: number;
}

export interface IngestRawContentDto {
  title: string;
  content: string;
  sourceType?: AiSourceType;
  sourceRefId?: string;
  collectionName?: QdrantCollectionName | string;
  metadata?: Record<string, unknown>;
}

export interface SemanticSearchDto {
  query: string;
  collection?: QdrantCollectionName | string;
  topK?: number;
  scoreThreshold?: number;
  filterMetadata?: Record<string, unknown>;
}

export interface SearchCitation {
  chunkId: string;
  sourceId: string;
  sourceType: string;
  title: string;
  chunkIndex: number;
  score: number;
  documentId?: string;
  snippet: string;
}

export interface SemanticSearchResultDto {
  query: string;
  totalHits: number;
  latencyMs: number;
  results: SearchCitation[];
}

export interface RagRetrievalQuery {
  query: string;
  organizationId: string;
  targetCollections?: string[];
  topK?: number;
  scoreThreshold?: number;
  maxContextTokens?: number;
}

export interface RagContextItem {
  citationId: number;
  sourceTitle: string;
  sourceType: string;
  chunkIndex: number;
  score: number;
  content: string;
  sourceRefId?: string;
}

export interface RagContext {
  formattedContext: string;
  items: RagContextItem[];
  totalTokensEstimated: number;
  sourceCount: number;
}

export interface RagPromptPayload {
  systemPrompt: string;
  userPrompt: string;
  ragContext: RagContext;
  model: string;
  assembledPayload: {
    messages: Array<{ role: 'system' | 'user'; content: string }>;
  };
}

export interface CollectionSummaryDto {
  name: string;
  vectorsCount: number;
  status: string;
  dimensions: number;
}

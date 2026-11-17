import { z } from 'zod';

export const semanticSearchSchema = z.object({
  query: z.string().min(1, 'Search query cannot be empty').max(1000),
  collection: z.string().optional(),
  topK: z.coerce.number().int().min(1).max(50).default(5),
  scoreThreshold: z.coerce.number().min(0).max(1).default(0.65),
  filterMetadata: z.record(z.unknown()).optional(),
});

export const ingestDocumentParamsSchema = z.object({
  id: z.string().uuid('Document ID must be a valid UUID'),
});

export const reindexCollectionSchema = z.object({
  collection: z.string().min(1, 'Collection name is required'),
});

export const searchHistoryQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const searchRequestSchema = z.object({
  body: semanticSearchSchema,
});

export const ingestDocRequestSchema = z.object({
  params: ingestDocumentParamsSchema,
});

export const reindexRequestSchema = z.object({
  body: reindexCollectionSchema,
});

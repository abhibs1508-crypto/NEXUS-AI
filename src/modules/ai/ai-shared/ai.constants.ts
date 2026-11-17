export const QDRANT_COLLECTIONS = [
  'employees',
  'documents',
  'policies',
  'recruitment',
  'learning',
  'performance',
  'engagement',
  'knowledge',
] as const;

export type QdrantCollectionName = (typeof QDRANT_COLLECTIONS)[number];

export const AI_CONSTANTS = {
  DEFAULT_CHUNK_SIZE: 1000,
  DEFAULT_CHUNK_OVERLAP: 200,
  DEFAULT_SCORE_THRESHOLD: 0.65,
  DEFAULT_TOP_K: 5,
  MAX_TOP_K: 50,
  MAX_CONTEXT_TOKENS: 4000,
  NOMIC_EMBED_DIMENSIONS: 768,
  BGE_M3_DIMENSIONS: 1024,
  DEFAULT_CHAT_MODEL: 'qwen2.5:7b',
  DEFAULT_EMBED_MODEL: 'nomic-embed-text',
  FALLBACK_EMBED_MODEL: 'bge-m3',
  CACHE_TTL_MS: 3600000, // 1 hour
  MAX_CACHE_SIZE: 1000,
} as const;

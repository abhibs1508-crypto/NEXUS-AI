export const semanticSearchOpenApi = {
  '/ai/search': {
    post: {
      tags: ['AI Knowledge Layer & Semantic Search'],
      summary: 'Execute semantic vector search across enterprise knowledge collections',
      description: 'Generates embedding vector and performs cosine similarity search across target collections with organization tenant isolation and score threshold filtering.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['query'],
              properties: {
                query: { type: 'string', example: 'What is the company leave policy for paternity leave?' },
                collection: { type: 'string', example: 'policies' },
                topK: { type: 'integer', default: 5, example: 5 },
                scoreThreshold: { type: 'number', default: 0.65, example: 0.7 },
                filterMetadata: { type: 'object' },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Search completed successfully with ranked citations',
        },
        400: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden / Feature disabled' },
      },
    },
  },
  '/ai/search/history': {
    get: {
      tags: ['AI Knowledge Layer & Semantic Search'],
      summary: 'Get semantic search query history',
      description: 'Retrieves previous semantic search queries and results for the authenticated user and organization.',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 20 },
        },
      ],
      responses: {
        200: { description: 'Query history retrieved' },
      },
    },
  },
  '/ai/search/sources': {
    get: {
      tags: ['AI Knowledge Layer & Semantic Search'],
      summary: 'List indexed knowledge sources',
      description: 'Lists all knowledge sources, document mappings, chunk counts, and sync statuses in the organization.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'collection', in: 'query', schema: { type: 'string' } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
        { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
      ],
      responses: {
        200: { description: 'Knowledge sources retrieved' },
      },
    },
  },
  '/ai/ingest/document/{id}': {
    post: {
      tags: ['AI Knowledge Layer & Semantic Search'],
      summary: 'Ingest and vectorize a DMS document',
      description: 'Extracts text, splits into 1000-character chunks (200 overlap), computes vector embeddings, and stores in Qdrant collections.',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
          description: 'Document UUID from Sprint 9 DMS',
        },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                collection: { type: 'string', default: 'documents', example: 'documents' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Document successfully ingested and vectorized' },
        404: { description: 'Document not found' },
      },
    },
  },
  '/ai/ingest/reindex': {
    post: {
      tags: ['AI Knowledge Layer & Semantic Search'],
      summary: 'Reindex all documents in a collection',
      description: 'Regenerates vector embeddings and updates vector points in Qdrant for all knowledge sources in a collection.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['collection'],
              properties: {
                collection: { type: 'string', example: 'policies' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Collection successfully reindexed' },
      },
    },
  },
  '/ai/collections': {
    get: {
      tags: ['AI Knowledge Layer & Semantic Search'],
      summary: 'List Qdrant vector collections',
      description: 'Returns status and configuration for the 8 core enterprise vector collections.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Vector collections listed' },
      },
    },
  },
};

export const talentPoolsOpenApi = {
  '/api/v1/talent-pools': {
    get: {
      tags: ['Recruitment - Talent Pools'],
      summary: 'List talent pools',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated talent pools' },
      },
    },
    post: {
      tags: ['Recruitment - Talent Pools'],
      summary: 'Create talent pool',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'Ex-FAANG Distributed Systems Pool' },
                description: { type: 'string', example: 'Top-tier senior and staff engineers for future leadership roles.' },
                tags: { type: 'array', items: { type: 'string' }, example: ['Distributed Systems', 'Go', 'Rust'] },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Talent pool created' },
      },
    },
  },
  '/api/v1/talent-pools/{id}': {
    get: {
      tags: ['Recruitment - Talent Pools'],
      summary: 'Get talent pool by ID with members',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Talent pool details with member candidates' },
      },
    },
  },
  '/api/v1/talent-pools/{id}/candidates': {
    post: {
      tags: ['Recruitment - Talent Pools'],
      summary: 'Add candidate to talent pool for future rediscovery',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId'],
              properties: {
                candidateId: { type: 'string', format: 'uuid' },
                notes: { type: 'string', example: 'Great culture fit, reached final round in Q1.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Candidate added to talent pool' },
      },
    },
  },
  '/api/v1/talent-pools/{id}/candidates/{candidateId}': {
    delete: {
      tags: ['Recruitment - Talent Pools'],
      summary: 'Remove candidate from talent pool',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        { name: 'candidateId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        200: { description: 'Candidate removed from talent pool' },
      },
    },
  },
};

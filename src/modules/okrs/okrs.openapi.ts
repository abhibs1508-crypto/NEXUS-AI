export const okrsOpenApiPaths = {
  '/okrs': {
    post: {
      tags: ['OKRs'],
      summary: 'Create objective',
      description: 'Creates a new quarterly objective with optional initial key results.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'title', 'quarter', 'year'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                title: { type: 'string', example: 'Increase Test Coverage' },
                description: { type: 'string', example: 'Achieve >85% test coverage across all services' },
                quarter: { type: 'integer', minimum: 1, maximum: 4, example: 1 },
                year: { type: 'integer', example: 2026 },
                keyResults: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['title', 'targetValue'],
                    properties: {
                      title: { type: 'string', example: 'Write 50 integration tests' },
                      targetValue: { type: 'number', example: 50 },
                      currentValue: { type: 'number', example: 10 },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Objective created' },
        400: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
    get: {
      tags: ['OKRs'],
      summary: 'List objectives',
      description: 'Retrieves a list of objectives for the organization.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'employeeId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'quarter', in: 'query', schema: { type: 'integer' } },
        { name: 'year', in: 'query', schema: { type: 'integer' } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'COMPLETED', 'CANCELLED'] } },
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
      ],
      responses: {
        200: { description: 'Objectives list' },
      },
    },
  },
  '/okrs/{id}': {
    get: {
      tags: ['OKRs'],
      summary: 'Get objective by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Objective details with key results' },
        404: { description: 'Objective not found' },
      },
    },
  },
  '/okrs/{id}/key-results': {
    post: {
      tags: ['OKRs'],
      summary: 'Add key result to objective',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'targetValue'],
              properties: {
                title: { type: 'string', example: 'Ship GraphQL API' },
                targetValue: { type: 'number', example: 100 },
                currentValue: { type: 'number', example: 0 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Key result added' },
        404: { description: 'Objective not found' },
      },
    },
  },
  '/okrs/key-results/{id}': {
    patch: {
      tags: ['OKRs'],
      summary: 'Update key result progress',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['currentValue'],
              properties: {
                currentValue: { type: 'number', example: 75 },
                status: { type: 'string', enum: ['ACTIVE', 'COMPLETED', 'CANCELLED'] },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Key result updated' },
        404: { description: 'Key result not found' },
      },
    },
  },
};

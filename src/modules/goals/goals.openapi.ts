export const goalsOpenApiPaths = {
  '/goals': {
    post: {
      tags: ['Goals'],
      summary: 'Create goal',
      description: 'Creates a new individual, team, department, or organization goal.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'title', 'targetValue', 'startDate', 'dueDate'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                departmentId: { type: 'string', format: 'uuid' },
                teamId: { type: 'string', format: 'uuid' },
                title: { type: 'string', example: 'Complete Architecture Audit' },
                description: { type: 'string', example: 'Comprehensive code and security review' },
                goalType: { type: 'string', enum: ['INDIVIDUAL', 'TEAM', 'DEPARTMENT', 'ORGANIZATION'] },
                targetValue: { type: 'number', example: 100 },
                currentValue: { type: 'number', example: 0 },
                startDate: { type: 'string', format: 'date', example: '2026-01-01' },
                dueDate: { type: 'string', format: 'date', example: '2026-06-30' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Goal created successfully' },
        400: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden or Feature disabled' },
      },
    },
    get: {
      tags: ['Goals'],
      summary: 'List goals',
      description: 'Retrieves a paginated list of goals with filtering options.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'employeeId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'departmentId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'teamId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'goalType', in: 'query', schema: { type: 'string', enum: ['INDIVIDUAL', 'TEAM', 'DEPARTMENT', 'ORGANIZATION'] } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'ACTIVE', 'ON_TRACK', 'AT_RISK', 'COMPLETED', 'CANCELLED'] } },
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
      ],
      responses: {
        200: { description: 'Goals retrieved successfully' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden or Feature disabled' },
      },
    },
  },
  '/goals/{id}': {
    get: {
      tags: ['Goals'],
      summary: 'Get goal by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Goal details' },
        404: { description: 'Goal not found' },
      },
    },
    patch: {
      tags: ['Goals'],
      summary: 'Update goal',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                targetValue: { type: 'number' },
                currentValue: { type: 'number' },
                status: { type: 'string', enum: ['DRAFT', 'ACTIVE', 'ON_TRACK', 'AT_RISK', 'COMPLETED', 'CANCELLED'] },
                dueDate: { type: 'string', format: 'date' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Goal updated' },
        404: { description: 'Goal not found' },
      },
    },
  },
  '/goals/{id}/progress': {
    post: {
      tags: ['Goals'],
      summary: 'Update goal progress',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['comment'],
              properties: {
                currentValue: { type: 'number' },
                progressPercentage: { type: 'number', minimum: 0, maximum: 100 },
                comment: { type: 'string', example: 'Milestone 2 finished' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Goal progress updated' },
        404: { description: 'Goal not found' },
      },
    },
  },
};

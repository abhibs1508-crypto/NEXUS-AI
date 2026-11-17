export const learningPathsOpenApi = {
  '/api/v1/learning-paths': {
    get: {
      tags: ['Learning - Paths'],
      summary: 'List learning paths',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Learning paths list' },
      },
    },
    post: {
      tags: ['Learning - Paths'],
      summary: 'Create learning path (learning.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title'],
              properties: {
                title: { type: 'string', example: 'Backend Architecture Path' },
                code: { type: 'string', example: 'LP-BACKEND-01' },
                description: { type: 'string' },
                targetRole: { type: 'string', example: 'Senior Staff Engineer' },
                level: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] },
                estimatedHours: { type: 'integer' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Learning path created' },
      },
    },
  },
  '/api/v1/learning-paths/{id}': {
    get: {
      tags: ['Learning - Paths'],
      summary: 'Get learning path details with steps',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Learning path details' },
      },
    },
    patch: {
      tags: ['Learning - Paths'],
      summary: 'Update learning path (learning.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Learning path updated' },
      },
    },
  },
  '/api/v1/learning-paths/{id}/steps': {
    post: {
      tags: ['Learning - Paths'],
      summary: 'Add step to learning path (learning.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Step added' },
      },
    },
  },
  '/api/v1/learning-paths/{id}/enroll': {
    post: {
      tags: ['Learning - Paths'],
      summary: 'Enroll employee in learning path',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Enrolled in learning path' },
      },
    },
  },
};

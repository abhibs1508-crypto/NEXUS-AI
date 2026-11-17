export const performanceOpenApiPaths = {
  '/performance/summary': {
    get: {
      tags: ['Workforce Intelligence'],
      summary: 'Get organization performance analytics summary',
      description: 'Aggregates workforce intelligence: average performance score, goal completion rate, review completion rate, top performers, and talent distribution.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Performance summary analytics' },
      },
    },
  },
  '/performance/promotion-readiness': {
    get: {
      tags: ['Workforce Intelligence'],
      summary: 'Get promotion readiness pipeline',
      description: 'Lists all employees with their performance score and algorithmic promotion readiness categorization.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Promotion candidates list' },
      },
    },
  },
  '/performance/promotions': {
    post: {
      tags: ['Workforce Intelligence'],
      summary: 'Create promotion recommendation',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'recommendedDesignationId'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                recommendedDesignationId: { type: 'string', format: 'uuid' },
                notes: { type: 'string', example: 'Strong contributor ready for Staff Engineer' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Promotion recommendation created' },
        404: { description: 'Employee not found' },
      },
    },
  },
  '/performance/promotions/{id}/status': {
    patch: {
      tags: ['Workforce Intelligence'],
      summary: 'Approve or reject promotion recommendation',
      description: 'If approved, the employee designation is automatically updated in the system.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['status'],
              properties: {
                status: { type: 'string', enum: ['APPROVED', 'REJECTED'] },
                reviewNotes: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Promotion recommendation status updated' },
        404: { description: 'Promotion recommendation not found' },
      },
    },
  },
};

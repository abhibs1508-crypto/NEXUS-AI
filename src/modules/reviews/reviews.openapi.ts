export const reviewsOpenApiPaths = {
  '/reviews/cycles': {
    post: {
      tags: ['Performance Reviews'],
      summary: 'Create review cycle',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'reviewType', 'startDate', 'endDate'],
              properties: {
                name: { type: 'string', example: 'H1 2026 Appraisal' },
                reviewType: { type: 'string', enum: ['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL'] },
                startDate: { type: 'string', format: 'date', example: '2026-01-01' },
                endDate: { type: 'string', format: 'date', example: '2026-06-30' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Review cycle created' },
      },
    },
    get: {
      tags: ['Performance Reviews'],
      summary: 'List review cycles',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'List of review cycles' },
      },
    },
  },
  '/reviews/cycles/{id}/start': {
    post: {
      tags: ['Performance Reviews'],
      summary: 'Start review cycle and generate employee reviews',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Cycle started and reviews initialized' },
        404: { description: 'Review cycle not found' },
        409: { description: 'Review cycle already closed' },
      },
    },
  },
  '/reviews/{id}/self': {
    post: {
      tags: ['Performance Reviews'],
      summary: 'Submit self assessment',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['achievements', 'challenges', 'learning', 'improvements', 'futureGoals'],
              properties: {
                achievements: { type: 'string' },
                challenges: { type: 'string' },
                learning: { type: 'string' },
                improvements: { type: 'string' },
                futureGoals: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Self assessment submitted' },
        404: { description: 'Review not found' },
        409: { description: 'Self assessment already submitted' },
      },
    },
  },
  '/reviews/{id}/manager': {
    post: {
      tags: ['Performance Reviews'],
      summary: 'Submit manager review',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['rating', 'strengths', 'weaknesses', 'recommendations'],
              properties: {
                rating: { type: 'number', minimum: 1, maximum: 5, example: 4.5 },
                strengths: { type: 'string' },
                weaknesses: { type: 'string' },
                recommendations: { type: 'string' },
                promotionRecommended: { type: 'boolean', example: true },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Manager review submitted and appraisal completed' },
        404: { description: 'Review not found' },
        409: { description: 'Manager review already submitted' },
      },
    },
  },
  '/reviews/{id}': {
    get: {
      tags: ['Performance Reviews'],
      summary: 'Get performance review details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Performance review details' },
        404: { description: 'Review not found' },
      },
    },
  },
};

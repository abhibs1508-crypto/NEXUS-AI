export const feedbackOpenApiPaths = {
  '/feedback/request': {
    post: {
      tags: ['360 Feedback'],
      summary: 'Request 360 feedback',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['reviewId', 'employeeId', 'reviewerId', 'feedbackType'],
              properties: {
                reviewId: { type: 'string', format: 'uuid' },
                employeeId: { type: 'string', format: 'uuid' },
                reviewerId: { type: 'string', format: 'uuid' },
                feedbackType: { type: 'string', enum: ['PEER', 'UPWARD', 'CROSS_FUNCTIONAL'] },
                anonymous: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Feedback request sent' },
      },
    },
  },
  '/feedback/submit': {
    post: {
      tags: ['360 Feedback'],
      summary: 'Submit feedback response',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['feedbackRequestId', 'comments', 'rating'],
              properties: {
                feedbackRequestId: { type: 'string', format: 'uuid' },
                comments: { type: 'string', example: 'Great cross-functional collaboration and leadership' },
                rating: { type: 'number', minimum: 1, maximum: 5, example: 4.8 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Feedback response submitted' },
        404: { description: 'Feedback request not found' },
        409: { description: 'Feedback already submitted' },
      },
    },
  },
  '/feedback/employee/{employeeId}': {
    get: {
      tags: ['360 Feedback'],
      summary: 'Get employee 360 feedback summary',
      description: 'Retrieves all submitted 360 feedbacks for an employee. Anonymized feedbacks have reviewer details masked.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Feedback summary with average rating' },
      },
    },
  },
};

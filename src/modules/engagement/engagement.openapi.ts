export const engagementOpenApi = {
  '/api/v1/engagement/me': {
    get: {
      tags: ['Engagement'],
      summary: 'Get calculated engagement score breakdown for logged-in user',
      responses: {
        200: { description: 'User engagement scores across dimensions' },
      },
    },
  },
  '/api/v1/engagement/overview': {
    get: {
      tags: ['Engagement'],
      summary: 'Get organization-wide engagement index and top engaged rankings',
      responses: {
        200: { description: 'Organization engagement metrics' },
      },
    },
  },
  '/api/v1/engagement/users/{userId}': {
    get: {
      tags: ['Engagement'],
      summary: 'Get engagement score for a specific user',
      parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'User engagement metrics' },
      },
    },
  },
};

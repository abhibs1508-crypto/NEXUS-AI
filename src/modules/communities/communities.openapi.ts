export const communitiesOpenApi = {
  '/api/v1/communities': {
    get: {
      tags: ['Communities'],
      summary: 'List interest, department, and project communities',
      responses: {
        200: { description: 'Paginated communities' },
      },
    },
    post: {
      tags: ['Communities'],
      summary: 'Create a new employee community',
      responses: {
        201: { description: 'Community created' },
      },
    },
  },
  '/api/v1/communities/{id}/join': {
    post: {
      tags: ['Communities'],
      summary: 'Join a community',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'Joined community' },
      },
    },
  },
  '/api/v1/communities/{id}/posts': {
    post: {
      tags: ['Communities'],
      summary: 'Create a post inside a community',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'Post created' },
      },
    },
  },
  '/api/v1/communities/{id}/health': {
    get: {
      tags: ['Communities'],
      summary: 'Get health and activity metrics for a community',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Community health tier and insights' },
      },
    },
  },
};

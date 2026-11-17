export const companyFeedOpenApi = {
  '/api/v1/feed': {
    get: {
      tags: ['Company Feed'],
      summary: 'List enterprise social feed posts',
      responses: {
        200: { description: 'Paginated feed posts' },
      },
    },
    post: {
      tags: ['Company Feed'],
      summary: 'Create a new post in the company feed',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['content'],
              properties: {
                content: { type: 'string' },
                feedType: { type: 'string', enum: ['PUBLIC', 'DEPARTMENT', 'PRIVATE_GROUP', 'LEADERSHIP'] },
                departmentId: { type: 'string' },
                isPinned: { type: 'boolean' },
                mediaUrls: { type: 'array', items: { type: 'string' } },
                tags: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Post created successfully' },
      },
    },
  },
  '/api/v1/feed/{id}': {
    get: {
      tags: ['Company Feed'],
      summary: 'Get feed post by ID with comments and reactions',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Post details' },
        404: { description: 'Post not found' },
      },
    },
    delete: {
      tags: ['Company Feed'],
      summary: 'Delete post',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Post deleted' },
      },
    },
  },
  '/api/v1/feed/{id}/comments': {
    post: {
      tags: ['Company Feed'],
      summary: 'Add a comment to a feed post',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'Comment added' },
      },
    },
  },
  '/api/v1/feed/{id}/reactions': {
    post: {
      tags: ['Company Feed'],
      summary: 'Toggle a reaction on a feed post',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Reaction toggled' },
      },
    },
  },
};

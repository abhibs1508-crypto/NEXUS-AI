export const recognitionOpenApi = {
  '/api/v1/recognition/awards': {
    get: {
      tags: ['Recognition'],
      summary: 'List peer, manager, and leadership recognition awards',
      responses: {
        200: { description: 'Paginated awards' },
      },
    },
    post: {
      tags: ['Recognition'],
      summary: 'Grant recognition award to an employee',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['receiverId', 'title', 'message'],
              properties: {
                receiverId: { type: 'string', format: 'uuid' },
                categoryId: { type: 'string', format: 'uuid' },
                recognitionType: {
                  type: 'string',
                  enum: ['PEER_TO_PEER', 'MANAGER', 'LEADERSHIP', 'MILESTONE', 'VALUES_BASED'],
                },
                title: { type: 'string' },
                message: { type: 'string' },
                points: { type: 'integer' },
                isPublic: { type: 'boolean' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Award granted successfully' },
      },
    },
  },
  '/api/v1/recognition/leaderboard': {
    get: {
      tags: ['Recognition'],
      summary: 'Get recognition leaderboard (top recognized employees and top givers)',
      responses: {
        200: { description: 'Leaderboard list' },
      },
    },
  },
  '/api/v1/recognition/nominations': {
    post: {
      tags: ['Recognition'],
      summary: 'Submit employee nomination for leadership/milestone awards',
      responses: {
        201: { description: 'Nomination submitted' },
      },
    },
  },
  '/api/v1/recognition/performance-impact/{employeeId}': {
    get: {
      tags: ['Recognition'],
      summary: 'Retrieve recognition summary formatted for Performance Review integration',
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Performance impact insights' },
      },
    },
  },
};

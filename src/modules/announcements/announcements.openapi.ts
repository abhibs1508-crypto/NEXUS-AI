export const announcementsOpenApi = {
  '/api/v1/announcements': {
    get: {
      tags: ['Announcements'],
      summary: 'List announcements with optional filters',
      responses: {
        200: { description: 'Paginated list of announcements' },
      },
    },
    post: {
      tags: ['Announcements'],
      summary: 'Create and optionally schedule/publish an announcement',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'content'],
              properties: {
                title: { type: 'string' },
                content: { type: 'string' },
                priority: { type: 'string', enum: ['LOW', 'NORMAL', 'HIGH', 'CRITICAL'] },
                isPinned: { type: 'boolean' },
                requiresAcknowledgement: { type: 'boolean' },
                targetScope: { type: 'string', enum: ['ALL', 'DEPARTMENT', 'LOCATION', 'SPECIFIC'] },
                targetIds: { type: 'array', items: { type: 'string' } },
                scheduledAt: { type: 'string', format: 'date-time' },
                expiresAt: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Announcement created successfully' },
      },
    },
  },
  '/api/v1/announcements/{id}': {
    get: {
      tags: ['Announcements'],
      summary: 'Get announcement by ID',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Announcement details' },
        404: { description: 'Announcement not found' },
      },
    },
    put: {
      tags: ['Announcements'],
      summary: 'Update announcement details',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Announcement updated' },
      },
    },
    delete: {
      tags: ['Announcements'],
      summary: 'Delete announcement',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Announcement deleted' },
      },
    },
  },
  '/api/v1/announcements/{id}/acknowledge': {
    post: {
      tags: ['Announcements'],
      summary: 'Record user acknowledgement of announcement',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Acknowledgement recorded' },
      },
    },
  },
};

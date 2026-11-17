export const trainingEventsOpenApi = {
  '/api/v1/training-events': {
    get: {
      tags: ['Learning - Training Events'],
      summary: 'List training events with filters',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Training events list' },
      },
    },
    post: {
      tags: ['Learning - Training Events'],
      summary: 'Schedule a new training event (training.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'startTime', 'endTime'],
              properties: {
                title: { type: 'string', example: 'Enterprise Architecture Workshop' },
                courseId: { type: 'string', format: 'uuid' },
                eventType: { type: 'string', enum: ['IN_PERSON', 'VIRTUAL', 'HYBRID', 'WEBINAR'] },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                capacity: { type: 'integer', default: 30 },
                location: { type: 'string' },
                meetingUrl: { type: 'string' },
                isCompliance: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Training event scheduled' },
      },
    },
  },
  '/api/v1/training-events/calendar': {
    get: {
      tags: ['Learning - Training Events'],
      summary: 'Get training calendar for month and year',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'month', in: 'query', schema: { type: 'integer' } },
        { name: 'year', in: 'query', schema: { type: 'integer' } },
      ],
      responses: {
        200: { description: 'Events calendar' },
      },
    },
  },
  '/api/v1/training-events/{id}': {
    get: {
      tags: ['Learning - Training Events'],
      summary: 'Get training event details with attendances',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Event details' },
      },
    },
    patch: {
      tags: ['Learning - Training Events'],
      summary: 'Update training event (training.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Event updated' },
      },
    },
  },
  '/api/v1/training-events/{id}/register': {
    post: {
      tags: ['Learning - Training Events'],
      summary: 'Register employee for training event',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Registered for training event' },
      },
    },
  },
  '/api/v1/training-events/{id}/attendance': {
    post: {
      tags: ['Learning - Training Events'],
      summary: 'Record attendance and rating for participant (training.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Attendance recorded' },
      },
    },
  },
};

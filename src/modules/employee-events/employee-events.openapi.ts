export const employeeEventsOpenApi = {
  '/api/v1/events': {
    get: {
      tags: ['Events'],
      summary: 'List town halls, hackathons, workshops, and culture events',
      responses: {
        200: { description: 'Paginated company events' },
      },
    },
    post: {
      tags: ['Events'],
      summary: 'Create and schedule a company event with optional workflow approval link',
      responses: {
        201: { description: 'Event created' },
      },
    },
  },
  '/api/v1/events/{id}/register': {
    post: {
      tags: ['Events'],
      summary: 'Register logged-in user for an event',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'Registered for event' },
      },
    },
  },
  '/api/v1/events/{id}/feedback': {
    post: {
      tags: ['Events'],
      summary: 'Submit post-event feedback rating and comments',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Feedback recorded' },
      },
    },
  },
};

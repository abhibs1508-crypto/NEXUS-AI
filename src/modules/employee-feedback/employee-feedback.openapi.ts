export const employeeFeedbackOpenApi = {
  '/api/v1/employee-feedback': {
    post: {
      tags: ['Feedback'],
      summary: 'Submit manager, peer, upward, culture, or anonymous feedback',
      responses: {
        201: { description: 'Feedback submitted' },
      },
    },
    get: {
      tags: ['Feedback'],
      summary: 'List feedback entries with filtering',
      responses: {
        200: { description: 'Paginated feedback entries' },
      },
    },
  },
  '/api/v1/employee-feedback/{id}/action': {
    put: {
      tags: ['Feedback'],
      summary: 'Review and action an employee feedback item',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Feedback action recorded' },
      },
    },
  },
};

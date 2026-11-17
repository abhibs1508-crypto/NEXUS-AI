export const pulseSurveysOpenApi = {
  '/api/v1/pulse-surveys/campaigns': {
    get: {
      tags: ['Pulse Surveys'],
      summary: 'List pulse survey campaigns (weekly, monthly, quarterly)',
      responses: {
        200: { description: 'Paginated pulse survey campaigns' },
      },
    },
    post: {
      tags: ['Pulse Surveys'],
      summary: 'Create a recurring pulse survey campaign',
      responses: {
        201: { description: 'Campaign created' },
      },
    },
  },
  '/api/v1/pulse-surveys/campaigns/{id}/responses': {
    post: {
      tags: ['Pulse Surveys'],
      summary: 'Submit quick response score and comment to a pulse question',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'Pulse response recorded' },
      },
    },
  },
  '/api/v1/pulse-surveys/campaigns/{id}/analytics': {
    get: {
      tags: ['Pulse Surveys'],
      summary: 'Get trend analysis, average score, and sentiment breakdown for a pulse campaign',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Pulse campaign analytics' },
      },
    },
  },
};

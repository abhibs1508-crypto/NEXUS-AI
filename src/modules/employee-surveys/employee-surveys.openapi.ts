export const employeeSurveysOpenApi = {
  '/api/v1/surveys': {
    get: {
      tags: ['Surveys'],
      summary: 'List organization surveys',
      responses: {
        200: { description: 'Paginated surveys list' },
      },
    },
    post: {
      tags: ['Surveys'],
      summary: 'Create and configure a new employee survey with questions',
      responses: {
        201: { description: 'Survey created' },
      },
    },
  },
  '/api/v1/surveys/{id}': {
    get: {
      tags: ['Surveys'],
      summary: 'Get survey details and question sequence',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Survey details' },
        404: { description: 'Survey not found' },
      },
    },
  },
  '/api/v1/surveys/{id}/responses': {
    post: {
      tags: ['Surveys'],
      summary: 'Submit answers to survey questions',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'Response recorded' },
      },
    },
  },
  '/api/v1/surveys/{id}/analytics': {
    get: {
      tags: ['Surveys'],
      summary: 'Get aggregated survey results, eNPS, ratings, and distribution',
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Survey analytics breakdown' },
      },
    },
  },
};

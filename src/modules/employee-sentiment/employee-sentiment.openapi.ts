export const employeeSentimentOpenApi = {
  '/api/v1/sentiment/latest': {
    get: {
      tags: ['Sentiment Analytics'],
      summary: 'Get latest calculated employee sentiment snapshot and department health score',
      parameters: [{ name: 'departmentId', in: 'query', schema: { type: 'string' } }],
      responses: {
        200: { description: 'Latest sentiment snapshot' },
      },
    },
  },
  '/api/v1/sentiment/snapshots': {
    post: {
      tags: ['Sentiment Analytics'],
      summary: 'Trigger recalculation and store new sentiment snapshot',
      responses: {
        201: { description: 'Snapshot generated' },
      },
    },
  },
  '/api/v1/sentiment/trends': {
    get: {
      tags: ['Sentiment Analytics'],
      summary: 'Get sentiment trend history over recent months',
      responses: {
        200: { description: 'Historical sentiment snapshots' },
      },
    },
  },
};

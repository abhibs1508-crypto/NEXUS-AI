export const recruitersOpenApi = {
  '/api/v1/recruiters/leaderboard': {
    get: {
      tags: ['Recruitment - Recruiter Management & Leaderboard'],
      summary: 'Get recruiter leaderboard ranked by hires completed, time to hire, and offer acceptance rate',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'period', in: 'query', schema: { type: 'string', example: '2026-Q1' } }],
      responses: {
        200: { description: 'Ranked recruiter leaderboard' },
      },
    },
  },
  '/api/v1/recruiters': {
    get: {
      tags: ['Recruitment - Recruiter Management & Leaderboard'],
      summary: 'List recruiters',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'isActive', in: 'query', schema: { type: 'boolean' } },
      ],
      responses: {
        200: { description: 'Paginated recruiters list' },
      },
    },
    post: {
      tags: ['Recruitment - Recruiter Management & Leaderboard'],
      summary: 'Register employee as recruiter',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                title: { type: 'string', example: 'Lead Technical Recruiter' },
                assignedRequisitions: { type: 'integer', default: 5 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Recruiter registered' },
      },
    },
  },
  '/api/v1/recruiters/{id}/metrics': {
    post: {
      tags: ['Recruitment - Recruiter Management & Leaderboard'],
      summary: 'Record or update recruiter performance metrics for period',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['period', 'positionsManaged', 'candidatesReviewed', 'interviewsScheduled', 'offersReleased', 'hiresCompleted', 'timeToHireDays', 'offerAcceptanceRate'],
              properties: {
                period: { type: 'string', example: '2026-Q1' },
                positionsManaged: { type: 'integer', example: 8 },
                candidatesReviewed: { type: 'integer', example: 140 },
                interviewsScheduled: { type: 'integer', example: 45 },
                offersReleased: { type: 'integer', example: 12 },
                hiresCompleted: { type: 'integer', example: 10 },
                timeToHireDays: { type: 'number', example: 28.5 },
                offerAcceptanceRate: { type: 'number', example: 83.3 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Recruiter metrics recorded' },
      },
    },
  },
};

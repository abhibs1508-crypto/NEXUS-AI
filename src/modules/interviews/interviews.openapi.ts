export const interviewsOpenApi = {
  '/api/v1/interviews': {
    get: {
      tags: ['Recruitment - Interviews & Scorecards'],
      summary: 'List scheduled interviews',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'applicationId', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'roundType', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated interviews list' },
      },
    },
    post: {
      tags: ['Recruitment - Interviews & Scorecards'],
      summary: 'Schedule interview with panel members',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['applicationId', 'title', 'scheduledStartTime', 'scheduledEndTime', 'panelMemberIds'],
              properties: {
                applicationId: { type: 'string', format: 'uuid' },
                roundNumber: { type: 'integer', default: 1 },
                roundType: { type: 'string', enum: ['INITIAL_SCREEN', 'TECHNICAL', 'SYSTEM_DESIGN', 'MANAGERIAL', 'CULTURE_FIT', 'EXECUTIVE'] },
                title: { type: 'string', example: 'Technical Architecture & Deep Dive' },
                scheduledStartTime: { type: 'string', format: 'date-time' },
                scheduledEndTime: { type: 'string', format: 'date-time' },
                meetingLink: { type: 'string', example: 'https://meet.google.com/xyz-abcd-efg' },
                panelMemberIds: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      employeeId: { type: 'string', format: 'uuid' },
                      isLead: { type: 'boolean', default: false },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Interview scheduled' },
      },
    },
  },
  '/api/v1/interviews/{id}': {
    get: {
      tags: ['Recruitment - Interviews & Scorecards'],
      summary: 'Get interview details with candidate assessment scores and panel members',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Interview details' },
        404: { description: 'Interview not found' },
      },
    },
  },
  '/api/v1/interviews/{id}/feedback': {
    post: {
      tags: ['Recruitment - Interviews & Scorecards'],
      summary: 'Submit panelist interview scorecard feedback',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['recommendation', 'technicalRating', 'communicationRating', 'problemSolvingRating', 'cultureFitRating', 'overallRating'],
              properties: {
                recommendation: { type: 'string', enum: ['STRONG_HIRE', 'HIRE', 'LEAN_HIRE', 'LEAN_NO_HIRE', 'NO_HIRE', 'STRONG_NO_HIRE'] },
                technicalRating: { type: 'number', minimum: 1, maximum: 5 },
                communicationRating: { type: 'number', minimum: 1, maximum: 5 },
                problemSolvingRating: { type: 'number', minimum: 1, maximum: 5 },
                cultureFitRating: { type: 'number', minimum: 1, maximum: 5 },
                overallRating: { type: 'number', minimum: 1, maximum: 5 },
                strengths: { type: 'string' },
                weaknesses: { type: 'string' },
                comments: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Feedback submitted' },
      },
    },
  },
  '/api/v1/interviews/{id}/consensus': {
    get: {
      tags: ['Recruitment - Interviews & Scorecards'],
      summary: 'Calculate panel consensus report, conflict index, and normalized hiring decision',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Consensus calculation with dissent detection' },
      },
    },
  },
};

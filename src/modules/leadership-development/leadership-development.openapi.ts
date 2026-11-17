export const leadershipDevelopmentOpenApi = {
  '/api/v1/leadership-development/programs': {
    get: {
      tags: ['Learning - Leadership Development'],
      summary: 'List leadership development programs (leadership.manage)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Programs list' },
      },
    },
    post: {
      tags: ['Learning - Leadership Development'],
      summary: 'Create leadership cohort program (leadership.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'cohortName', 'startDate', 'endDate'],
              properties: {
                title: { type: 'string', example: 'Executive Leadership Acceleration' },
                cohortName: { type: 'string', example: 'Cohort 2026-A' },
                startDate: { type: 'string', format: 'date-time' },
                endDate: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Leadership program created' },
      },
    },
  },
  '/api/v1/leadership-development/programs/{id}/enroll': {
    post: {
      tags: ['Learning - Leadership Development'],
      summary: 'Enroll participant in leadership program (leadership.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Participant enrolled' },
      },
    },
  },
  '/api/v1/leadership-development/profiles': {
    post: {
      tags: ['Learning - Leadership Development'],
      summary: 'Create or update leadership readiness profile (leadership.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'targetRole'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                targetRole: { type: 'string', example: 'Vice President of Engineering' },
                mentorId: { type: 'string', format: 'uuid' },
                flightRisk: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Leadership profile saved' },
      },
    },
  },
  '/api/v1/leadership-development/profiles/{employeeId}': {
    get: {
      tags: ['Learning - Leadership Development'],
      summary: 'Get leadership profile of an employee (leadership.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Leadership profile' },
      },
    },
  },
  '/api/v1/leadership-development/evaluate/{employeeId}': {
    post: {
      tags: ['Learning - Leadership Development'],
      summary: 'Evaluate leadership readiness score across 5 competencies (leadership.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: [
                'strategicThinking',
                'peopleManagement',
                'conflictResolution',
                'deliveryExecution',
                'executiveCommunication',
              ],
              properties: {
                strategicThinking: { type: 'number', minimum: 0, maximum: 100 },
                peopleManagement: { type: 'number', minimum: 0, maximum: 100 },
                conflictResolution: { type: 'number', minimum: 0, maximum: 100 },
                deliveryExecution: { type: 'number', minimum: 0, maximum: 100 },
                executiveCommunication: { type: 'number', minimum: 0, maximum: 100 },
                capstoneProjectScore: { type: 'number' },
                mentorFeedbackRating: { type: 'number' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Readiness evaluation score and pipeline tier' },
      },
    },
  },
};

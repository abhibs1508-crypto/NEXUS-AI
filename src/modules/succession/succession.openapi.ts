export const successionOpenApi = {
  '/api/v1/succession': {
    get: {
      tags: ['Recruitment - Succession Planning'],
      summary: 'List succession plans',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'criticality', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated succession plans' },
      },
    },
    post: {
      tags: ['Recruitment - Succession Planning'],
      summary: 'Create succession plan for critical role',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['designationId'],
              properties: {
                designationId: { type: 'string', format: 'uuid' },
                currentIncumbentId: { type: 'string', format: 'uuid' },
                criticality: { type: 'string', enum: ['CRITICAL', 'HIGH', 'MEDIUM'], default: 'HIGH' },
                riskOfVacancy: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
                emergencySuccessorId: { type: 'string', format: 'uuid' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Succession plan created' },
      },
    },
  },
  '/api/v1/succession/{id}/candidates': {
    post: {
      tags: ['Recruitment - Succession Planning'],
      summary: 'Nominate successor candidate and evaluate readiness rating',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                readiness: { type: 'string', enum: ['READY_NOW', 'READY_IN_1_YEAR', 'READY_IN_2_YEARS', 'HIGH_POTENTIAL_FUTURE'] },
                performanceRating: { type: 'number', minimum: 1, maximum: 5 },
                potentialRating: { type: 'number', minimum: 1, maximum: 5 },
                skillMatchPercentage: { type: 'number', minimum: 0, maximum: 100 },
                developmentPlan: { type: 'string', example: 'Lead Q4 distributed tracing overhaul.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Successor nominated with computed readiness score' },
      },
    },
  },
  '/api/v1/succession/{id}/risk': {
    get: {
      tags: ['Recruitment - Succession Planning'],
      summary: 'Evaluate vacancy risk and pipeline resilience for critical role',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Vacancy risk score, level, and mitigation recommendations' },
      },
    },
  },
};

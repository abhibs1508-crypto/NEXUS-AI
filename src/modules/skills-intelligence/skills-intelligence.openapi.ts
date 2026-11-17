export const skillsIntelligenceOpenApi = {
  '/api/v1/skills-intelligence/gap-analysis': {
    post: {
      tags: ['Learning - Skills Intelligence'],
      summary: 'Evaluate skill gap against benchmark role requirements (skills.intelligence.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'benchmarks'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                designationId: { type: 'string', format: 'uuid' },
                benchmarks: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['skillName', 'targetLevel'],
                    properties: {
                      skillName: { type: 'string' },
                      targetLevel: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] },
                      isCritical: { type: 'boolean' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Skill gap evaluation completed and profile saved' },
      },
    },
  },
  '/api/v1/skills-intelligence/profiles/{employeeId}': {
    get: {
      tags: ['Learning - Skills Intelligence'],
      summary: 'Get employee skill gap profile',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Skill gap profile with item breakdown' },
      },
    },
  },
  '/api/v1/skills-intelligence/recommendations/{employeeId}': {
    get: {
      tags: ['Learning - Skills Intelligence'],
      summary: 'Get AI prioritized course recommendations based on skill gaps',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Scored recommendations list' },
      },
    },
  },
  '/api/v1/skills-intelligence/promotion-readiness/{employeeId}': {
    get: {
      tags: ['Learning - Skills Intelligence'],
      summary: 'Evaluate employee promotion readiness score across learning metrics',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Promotion readiness evaluation score and status' },
      },
    },
  },
};

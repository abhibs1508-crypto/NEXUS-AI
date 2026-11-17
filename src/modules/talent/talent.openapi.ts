export const talentOpenApiPaths = {
  '/talent/9-box': {
    get: {
      tags: ['Talent Intelligence'],
      summary: 'Get 9-box talent matrix distribution',
      description: 'Calculates and categorizes organization workforce into the standard 9-box performance vs potential grid.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: '9-Box talent distribution and employee lists' },
      },
    },
  },
  '/talent/attrition-risk': {
    get: {
      tags: ['Talent Intelligence'],
      summary: 'Get attrition risk analysis',
      description: 'Evaluates leave patterns, appraisal ratings, and tenure stagnation to predict employee flight risk.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Attrition risk list with risk factor breakdowns' },
      },
    },
  },
  '/talent/profile/{employeeId}': {
    get: {
      tags: ['Talent Intelligence'],
      summary: 'Get employee talent profile',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Employee talent profile' },
        404: { description: 'Employee not found' },
      },
    },
  },
  '/talent/calculate/{employeeId}': {
    post: {
      tags: ['Talent Intelligence'],
      summary: 'Recalculate employee talent intelligence profile',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Recalculated talent profile' },
        404: { description: 'Employee not found' },
      },
    },
  },
};

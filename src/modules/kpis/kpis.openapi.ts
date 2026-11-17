export const kpisOpenApiPaths = {
  '/kpis/templates': {
    post: {
      tags: ['KPIs'],
      summary: 'Create KPI template',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'unit'],
              properties: {
                name: { type: 'string', example: 'Code Review Turnaround' },
                description: { type: 'string', example: 'Average hours to review PR' },
                unit: { type: 'string', example: 'hours' },
                weight: { type: 'number', example: 1.5 },
                isActive: { type: 'boolean', example: true },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'KPI template created' },
      },
    },
    get: {
      tags: ['KPIs'],
      summary: 'List KPI templates',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'List of KPI templates' },
      },
    },
  },
  '/kpis/assign': {
    post: {
      tags: ['KPIs'],
      summary: 'Assign KPI to employee',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'kpiTemplateId', 'targetValue'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                kpiTemplateId: { type: 'string', format: 'uuid' },
                targetValue: { type: 'number', example: 100 },
                actualValue: { type: 'number', example: 0 },
                weight: { type: 'number', example: 1.0 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'KPI assigned' },
      },
    },
  },
  '/kpis/employee/{employeeId}': {
    get: {
      tags: ['KPIs'],
      summary: 'Get employee KPIs and overall score',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Employee KPIs and weighted overall score' },
      },
    },
  },
  '/kpis/employee/{id}': {
    patch: {
      tags: ['KPIs'],
      summary: 'Update employee KPI actual value',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['actualValue'],
              properties: {
                actualValue: { type: 'number', example: 95 },
                targetValue: { type: 'number', example: 100 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Employee KPI updated' },
      },
    },
  },
};

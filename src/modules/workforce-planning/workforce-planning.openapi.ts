export const workforcePlanningOpenApiPaths = {
  '/workforce/forecast': {
    get: {
      tags: ['Workforce Planning & Forecasting'],
      summary: 'Get future workforce resource forecast',
      description: 'Calculates project demands, capacity, and hiring gaps across horizons (30, 60, 90, 180 days).',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'horizon', in: 'query', schema: { type: 'string', enum: ['30_DAYS', '60_DAYS', '90_DAYS', '180_DAYS'], default: '90_DAYS' } }],
      responses: {
        200: { description: 'Workforce demand and capacity prediction' },
      },
    },
    post: {
      tags: ['Workforce Planning & Forecasting'],
      summary: 'Generate and persist workforce forecast snapshot',
      security: [{ bearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                horizon: { type: 'string', enum: ['30_DAYS', '60_DAYS', '90_DAYS', '180_DAYS'], default: '90_DAYS' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Forecast generated and persisted successfully' },
      },
    },
  },
  '/workforce/demand': {
    get: {
      tags: ['Workforce Planning & Forecasting'],
      summary: 'Get project demand predictions',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'horizon', in: 'query', schema: { type: 'string', enum: ['30_DAYS', '60_DAYS', '90_DAYS', '180_DAYS'], default: '90_DAYS' } }],
      responses: {
        200: { description: 'Project-level demand in FTE and hours' },
      },
    },
  },
  '/workforce/skill-gap': {
    get: {
      tags: ['Workforce Planning & Forecasting'],
      summary: 'Get workforce skill gap analysis',
      description: 'Compares active project technological requirements against the current workforce skill inventory, highlighting deficit headcounts.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Skill gap analysis report' },
      },
    },
  },
  '/workforce/dashboard': {
    get: {
      tags: ['Workforce Planning & Forecasting'],
      summary: 'Get workforce health dashboard',
      description: 'Returns real-time capacity, utilization percentage, bench headcount, bench %, and forecast demand FTE.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Workforce health metrics' },
      },
    },
  },
  '/workforce/executive-command-center': {
    get: {
      tags: ['Workforce Planning & Forecasting'],
      summary: 'Get Executive Command Center 360 overview',
      description: 'Unified high-level organization command center bringing together Projects, Resources, Financials, and Forecasts.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Executive command center data' },
      },
    },
  },
};

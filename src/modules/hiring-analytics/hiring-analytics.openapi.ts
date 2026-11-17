export const hiringAnalyticsOpenApi = {
  '/api/v1/hiring-analytics/summary': {
    get: {
      tags: ['Recruitment - Hiring Analytics & Forecasting'],
      summary: 'Get recruitment executive summary metrics (open reqs, candidates, velocity, offer acceptance)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Recruitment summary metrics' },
      },
    },
  },
  '/api/v1/hiring-analytics/forecast': {
    get: {
      tags: ['Recruitment - Hiring Analytics & Forecasting'],
      summary: 'Generate recruitment forecasting across 30, 60, 90, or 180 day horizons',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'horizonDays',
          in: 'query',
          schema: { type: 'integer', enum: [30, 60, 90, 180], default: 90 },
        },
      ],
      responses: {
        200: { description: 'Projected demand, department forecasts, skill gaps, and suggested requisitions' },
      },
    },
  },
  '/api/v1/hiring-analytics/velocity': {
    get: {
      tags: ['Recruitment - Hiring Analytics & Forecasting'],
      summary: 'Calculate hiring velocity, stage duration, and ATS pipeline bottlenecks',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Funnel stage velocity analysis' },
      },
    },
  },
};

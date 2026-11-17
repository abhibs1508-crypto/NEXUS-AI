export const learningAnalyticsOpenApi = {
  '/api/v1/learning-analytics/summary': {
    get: {
      tags: ['Learning - Analytics'],
      summary: 'Executive learning analytics summary dashboard (analytics.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Summary statistics across all LMS modules' },
      },
    },
  },
  '/api/v1/learning-analytics/departments': {
    get: {
      tags: ['Learning - Analytics'],
      summary: 'Department-level learning index and completion metrics (analytics.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Department metrics breakdown' },
      },
    },
  },
  '/api/v1/learning-analytics/compliance-audit': {
    get: {
      tags: ['Learning - Analytics'],
      summary: 'Mandatory compliance audit report (POSH, Security, Privacy) (analytics.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Compliance audit with risk level and overdue items' },
      },
    },
  },
};

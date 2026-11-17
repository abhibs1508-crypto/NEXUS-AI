export const engagementAnalyticsOpenApi = {
  '/api/v1/engagement-analytics/dashboard': {
    get: {
      tags: ['Engagement Analytics'],
      summary: 'Get executive engagement dashboard metrics, satisfaction score, eNPS, and department comparison',
      responses: {
        200: { description: 'Executive dashboard KPIs' },
      },
    },
  },
  '/api/v1/engagement-analytics/snapshots': {
    post: {
      tags: ['Engagement Analytics'],
      summary: 'Store periodic snapshot of organization engagement metrics',
      responses: {
        201: { description: 'Snapshot recorded' },
      },
    },
  },
};

export const workflowAnalyticsOpenApi = {
  '/workflow-analytics/dashboard': {
    get: {
      tags: ['Workflows - Analytics'],
      summary: 'Get workflow executive dashboard metrics',
      description: 'Returns real-time KPI metrics: Total Workflows, Completed, Rejected, Escalated, SLA Compliance %, Bottlenecks, Average Cycle Time, Department Speed, Top Delays, and Top Escalations.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Analytics dashboard metrics' },
      },
    },
  },
  '/workflow-analytics/snapshots': {
    get: {
      tags: ['Workflows - Analytics'],
      summary: 'Get historical workflow analytics snapshots',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer', default: 30 } }],
      responses: {
        200: { description: 'Historical snapshots' },
      },
    },
    post: {
      tags: ['Workflows - Analytics'],
      summary: 'Capture daily workflow analytics snapshot',
      security: [{ bearerAuth: [] }],
      responses: {
        201: { description: 'Snapshot captured and saved' },
      },
    },
  },
};

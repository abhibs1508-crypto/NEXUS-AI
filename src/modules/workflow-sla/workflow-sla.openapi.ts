export const workflowSlaOpenApi = {
  '/workflow-sla/metrics': {
    get: {
      tags: ['Workflows - SLA'],
      summary: 'Get organization SLA compliance metrics',
      description: 'Calculates Average Approval Time, Median Approval Time, and SLA Compliance % across all workflows.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'SLA metrics calculated' },
      },
    },
  },
  '/workflow-sla': {
    get: {
      tags: ['Workflows - SLA'],
      summary: 'List SLA rules',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'workflowType', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'SLA rules list' },
      },
    },
    post: {
      tags: ['Workflows - SLA'],
      summary: 'Create workflow SLA rule',
      description: 'Configure target resolution thresholds, warning alerts (e.g. 80%), and automated breach escalation actions.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'maxDurationMinutes'],
              properties: {
                name: { type: 'string', example: 'Standard Offer SLA (48 Hours)' },
                workflowType: { type: 'string', example: 'JOB_OFFER' },
                maxDurationMinutes: { type: 'integer', example: 2880 },
                warningThresholdPercent: { type: 'integer', example: 80 },
                breachAction: { type: 'string', example: 'ESCALATE' },
                escalateToRole: { type: 'string', example: 'DIRECTOR' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'SLA rule created' },
      },
    },
  },
  '/workflow-sla/{id}': {
    get: {
      tags: ['Workflows - SLA'],
      summary: 'Get SLA rule details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'SLA rule details' },
        404: { description: 'Not found' },
      },
    },
    put: {
      tags: ['Workflows - SLA'],
      summary: 'Update SLA rule',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'SLA rule updated' },
      },
    },
  },
  '/workflow-sla/instances/{id}/evaluate': {
    post: {
      tags: ['Workflows - SLA'],
      summary: 'Evaluate workflow instance SLA status',
      description: 'Calculates elapsed minutes, remaining minutes, warning threshold, and marks breached if target exceeded.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Instance SLA evaluated' },
      },
    },
  },
};

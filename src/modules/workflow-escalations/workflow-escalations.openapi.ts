export const workflowEscalationsOpenApi = {
  '/workflow-escalations': {
    get: {
      tags: ['Workflows - Escalations'],
      summary: 'List workflow escalations',
      description: 'Fetch escalations with filter by instanceId, status, escalationType, and escalateToRole.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'instanceId', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'escalateToRole', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Escalations list' },
      },
    },
    post: {
      tags: ['Workflows - Escalations'],
      summary: 'Trigger workflow escalation',
      description: 'Escalate an overdue or blocked workflow instance to a higher management role (Manager, Director, VP).',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['instanceId', 'escalateToRole', 'reason'],
              properties: {
                instanceId: { type: 'string', format: 'uuid' },
                escalationType: { type: 'string', enum: ['TIME_BASED', 'ROLE_BASED', 'MANAGER', 'DEPARTMENT_HEAD', 'EXECUTIVE'] },
                escalateToRole: { type: 'string', example: 'DIRECTOR' },
                reason: { type: 'string', example: 'Pending for 72 hours without response' },
                triggerAfterMinutes: { type: 'integer', example: 4320 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Escalation triggered' },
      },
    },
  },
  '/workflow-escalations/evaluate-pending': {
    post: {
      tags: ['Workflows - Escalations'],
      summary: 'Evaluate SLA delays & trigger time-based ladder escalations',
      description: 'Scans all pending workflows and applies enterprise escalation ladder (48h -> Manager, 72h -> Director, 96h -> VP).',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Evaluation completed' },
      },
    },
  },
  '/workflow-escalations/{id}': {
    get: {
      tags: ['Workflows - Escalations'],
      summary: 'Get escalation details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Escalation details' },
        404: { description: 'Not found' },
      },
    },
  },
  '/workflow-escalations/{id}/resolve': {
    post: {
      tags: ['Workflows - Escalations'],
      summary: 'Resolve workflow escalation',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['notes'],
              properties: {
                notes: { type: 'string', example: 'Addressed in executive standup, review unblocked' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Escalation resolved' },
      },
    },
  },
};

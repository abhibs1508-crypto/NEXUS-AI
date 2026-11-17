export const workflowDelegationsOpenApi = {
  '/workflow-delegations': {
    get: {
      tags: ['Workflows - Delegations'],
      summary: 'List workflow delegations',
      description: 'Fetch delegations with filter by delegatorId, delegateId, workflowType, and status.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'delegatorId', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Delegations list' },
      },
    },
    post: {
      tags: ['Workflows - Delegations'],
      summary: 'Create workflow delegation',
      description: 'Delegate approval authority to an acting proxy user for a specified date range and workflow type.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['delegateId', 'startDate', 'endDate'],
              properties: {
                delegateId: { type: 'string', format: 'uuid' },
                workflowType: { type: 'string', example: 'LEAVE_REQUEST' },
                startDate: { type: 'string', format: 'date-time' },
                endDate: { type: 'string', format: 'date-time' },
                reason: { type: 'string', example: 'Annual leave absence - delegate to acting manager' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Delegation created' },
      },
    },
  },
  '/workflow-delegations/{id}': {
    get: {
      tags: ['Workflows - Delegations'],
      summary: 'Get workflow delegation details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Delegation details' },
        404: { description: 'Not found' },
      },
    },
  },
  '/workflow-delegations/{id}/revoke': {
    post: {
      tags: ['Workflows - Delegations'],
      summary: 'Revoke active workflow delegation',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['reason'],
              properties: {
                reason: { type: 'string', example: 'Returned from leave early' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Delegation revoked' },
      },
    },
  },
};

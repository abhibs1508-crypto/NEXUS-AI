export const workflowApprovalsOpenApi = {
  '/workflow-approvals/pending': {
    get: {
      tags: ['Workflows - Approvals'],
      summary: 'Get pending workflow approval requests',
      description: 'Fetch approval tasks pending decision for the authenticated approver or designated delegate.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'workflowType', in: 'query', schema: { type: 'string' } },
        { name: 'approverId', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Pending approvals list' },
      },
    },
  },
  '/workflow-approvals/{id}': {
    get: {
      tags: ['Workflows - Approvals'],
      summary: 'Get workflow approval details by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Approval details' },
        404: { description: 'Not found' },
      },
    },
  },
  '/workflow-approvals/{id}/decide': {
    post: {
      tags: ['Workflows - Approvals'],
      summary: 'Submit decision on workflow approval task',
      description: 'Review, approve, or reject an approval step. Evaluates multi-step and parallel/majority/weighted execution rules.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['decision'],
              properties: {
                decision: { type: 'string', enum: ['APPROVED', 'REJECTED', 'DELEGATED', 'ABSTAINED'], example: 'APPROVED' },
                comments: { type: 'string', example: 'Approved after budget and headcount confirmation.' },
                weight: { type: 'number', example: 1.0 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Approval decision processed and state evaluated' },
        409: { description: 'Step already decided' },
      },
    },
  },
};

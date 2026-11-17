export const workflowInstancesOpenApi = {
  '/workflow-instances': {
    get: {
      tags: ['Workflows - Instances'],
      summary: 'List workflow instances',
      description: 'Retrieve paginated workflow instances with filter by status, workflowType, SLA status, and target entity.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'workflowType', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'slaStatus', in: 'query', schema: { type: 'string' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Instances retrieved' },
      },
    },
    post: {
      tags: ['Workflows - Instances'],
      summary: 'Launch new workflow instance',
      description: 'Initialize a new workflow instance for an entity (leave, offer, requisition, document, reimbursement) with dynamic conditional routing.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['workflowType', 'title', 'targetEntity', 'targetEntityId'],
              properties: {
                workflowType: { type: 'string', example: 'JOB_OFFER' },
                title: { type: 'string', example: 'Offer Approval for Lead Architect' },
                targetEntity: { type: 'string', example: 'JobOffer' },
                targetEntityId: { type: 'string', example: 'offer-uuid-1234' },
                priority: { type: 'string', example: 'HIGH' },
                payloadJson: {
                  type: 'object',
                  properties: {
                    salary: { type: 'number', example: 1800000 },
                    department: { type: 'string', example: 'Engineering' },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Workflow instance created and routed' },
      },
    },
  },
  '/workflow-instances/{id}': {
    get: {
      tags: ['Workflows - Instances'],
      summary: 'Get workflow instance details with audit and approval trail',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Workflow instance details' },
        404: { description: 'Not found' },
      },
    },
  },
  '/workflow-instances/{id}/cancel': {
    post: {
      tags: ['Workflows - Instances'],
      summary: 'Cancel in-flight workflow instance',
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
                reason: { type: 'string', example: 'Candidate withdrew application' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Workflow instance cancelled' },
      },
    },
  },
  '/workflow-instances/{id}/comments': {
    post: {
      tags: ['Workflows - Instances'],
      summary: 'Add note or comment to workflow instance',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['commentText'],
              properties: {
                commentText: { type: 'string', example: 'Budget approval confirmed in quarterly review meeting.' },
                isInternalOnly: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Comment added' },
      },
    },
  },
};

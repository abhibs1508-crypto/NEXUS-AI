export const workflowRulesOpenApi = {
  '/workflow-rules': {
    get: {
      tags: ['Workflows - Rules'],
      summary: 'List conditional workflow routing rules',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'triggerEvent', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Rules list' },
      },
    },
    post: {
      tags: ['Workflows - Rules'],
      summary: 'Create conditional IF-THEN-ELSE rule',
      description: 'Define automated routing, auto-approval, or escalation predicates based on amount, department, designation, location, risk level, or custom metadata.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'triggerEvent', 'conditionExpression', 'actionType'],
              properties: {
                name: { type: 'string', example: 'High Salary Executive Escalation' },
                triggerEvent: { type: 'string', example: 'JOB_OFFER_CREATED' },
                conditionExpression: { type: 'string', example: 'amount > 2500000' },
                actionType: { type: 'string', example: 'ROUTE_TO_STEP' },
                priority: { type: 'integer', example: 10 },
                conditions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      field: { type: 'string', example: 'amount' },
                      operator: { type: 'string', example: 'GREATER_THAN' },
                      value: { type: 'string', example: '2500000' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Rule created' },
      },
    },
  },
  '/workflow-rules/evaluate': {
    post: {
      tags: ['Workflows - Rules'],
      summary: 'Evaluate rules against payload context',
      description: 'Dry-run evaluation of conditional rules against an input context (amount, department, location, etc.).',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['context'],
              properties: {
                context: {
                  type: 'object',
                  properties: {
                    amount: { type: 'number', example: 3000000 },
                    department: { type: 'string', example: 'Engineering' },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Evaluation result' },
      },
    },
  },
  '/workflow-rules/{id}': {
    get: {
      tags: ['Workflows - Rules'],
      summary: 'Get rule details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Rule details' },
        404: { description: 'Not found' },
      },
    },
    put: {
      tags: ['Workflows - Rules'],
      summary: 'Update rule',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Rule updated' },
      },
    },
    delete: {
      tags: ['Workflows - Rules'],
      summary: 'Delete rule',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Rule deleted' },
      },
    },
  },
};

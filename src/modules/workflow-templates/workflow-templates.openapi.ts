export const workflowTemplatesOpenApi = {
  '/workflow-templates': {
    get: {
      tags: ['Workflows - Templates'],
      summary: 'List workflow templates',
      description: 'Retrieve paginated workflow templates with filtering by workflowType and category.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'workflowType', in: 'query', schema: { type: 'string' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Templates retrieved successfully' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden: Feature disabled or insufficient permissions' },
      },
    },
    post: {
      tags: ['Workflows - Templates'],
      summary: 'Create workflow template',
      description: 'Create a new reusable workflow template with initial published version and steps.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['code', 'name', 'workflowType'],
              properties: {
                code: { type: 'string', example: 'LEAVE_REQUEST_CUSTOM' },
                name: { type: 'string', example: 'Custom Leave Approval Flow' },
                description: { type: 'string' },
                workflowType: { type: 'string', example: 'LEAVE_REQUEST' },
                steps: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      stepOrder: { type: 'integer' },
                      name: { type: 'string' },
                      approvalMode: { type: 'string', example: 'SINGLE' },
                      approverRole: { type: 'string', example: 'MANAGER' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Workflow template created' },
        409: { description: 'Template code already exists' },
      },
    },
  },
  '/workflow-templates/seed-defaults': {
    post: {
      tags: ['Workflows - Templates'],
      summary: 'Seed standard workflow templates',
      description: 'Idempotently seed default templates across HRMS, Payroll, Recruitment, LMS, Performance, and DMS.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Standard templates seeded' },
      },
    },
  },
  '/workflow-templates/{id}': {
    get: {
      tags: ['Workflows - Templates'],
      summary: 'Get workflow template by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Template retrieved' },
        404: { description: 'Template not found' },
      },
    },
    put: {
      tags: ['Workflows - Templates'],
      summary: 'Update workflow template metadata',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Template updated' },
      },
    },
  },
  '/workflow-templates/{id}/versions': {
    post: {
      tags: ['Workflows - Templates'],
      summary: 'Create and publish new template version',
      description: 'Creates a new version of the workflow template without affecting in-flight instances.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        201: { description: 'New version published' },
      },
    },
  },
};

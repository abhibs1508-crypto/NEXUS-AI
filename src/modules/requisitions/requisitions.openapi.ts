export const requisitionsOpenApi = {
  '/api/v1/requisitions': {
    get: {
      tags: ['Recruitment - Job Requisitions'],
      summary: 'List job requisitions',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'departmentId', in: 'query', schema: { type: 'string' } },
        { name: 'hiringManagerId', in: 'query', schema: { type: 'string' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated job requisitions list' },
        401: { description: 'Unauthorized' },
      },
    },
    post: {
      tags: ['Recruitment - Job Requisitions'],
      summary: 'Create job requisition',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'departmentId', 'hiringManagerId'],
              properties: {
                title: { type: 'string', example: 'Senior AI Research Engineer' },
                departmentId: { type: 'string', format: 'uuid' },
                designationId: { type: 'string', format: 'uuid' },
                hiringManagerId: { type: 'string', format: 'uuid' },
                headcount: { type: 'integer', default: 1 },
                employmentType: { type: 'string', default: 'FULL_TIME' },
                workplaceType: { type: 'string', enum: ['ON_SITE', 'REMOTE', 'HYBRID'] },
                minSalary: { type: 'number', example: 120000 },
                maxSalary: { type: 'number', example: 160000 },
                currency: { type: 'string', default: 'USD' },
                skillsRequired: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Job requisition created' },
        400: { description: 'Validation error' },
      },
    },
  },
  '/api/v1/requisitions/{id}': {
    get: {
      tags: ['Recruitment - Job Requisitions'],
      summary: 'Get job requisition by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Job requisition details' },
        404: { description: 'Requisition not found' },
      },
    },
    patch: {
      tags: ['Recruitment - Job Requisitions'],
      summary: 'Update job requisition',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                headcount: { type: 'integer' },
                minSalary: { type: 'number' },
                maxSalary: { type: 'number' },
                status: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Job requisition updated' },
        404: { description: 'Requisition not found' },
      },
    },
  },
  '/api/v1/requisitions/{id}/approve': {
    post: {
      tags: ['Recruitment - Job Requisitions'],
      summary: 'Approve or reject job requisition',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['approved'],
              properties: {
                approved: { type: 'boolean', example: true },
                rejectionReason: { type: 'string', example: 'Headcount frozen until Q3' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Requisition approval status updated' },
        404: { description: 'Requisition not found' },
      },
    },
  },
};

export const jobPostingsOpenApi = {
  '/api/v1/job-postings': {
    get: {
      tags: ['Recruitment - Job Postings'],
      summary: 'List job postings',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'isPublished', in: 'query', schema: { type: 'boolean' } },
        { name: 'isInternalOnly', in: 'query', schema: { type: 'boolean' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated job postings list' },
      },
    },
    post: {
      tags: ['Recruitment - Job Postings'],
      summary: 'Create job posting from approved requisition',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['requisitionId', 'title', 'description'],
              properties: {
                requisitionId: { type: 'string', format: 'uuid' },
                title: { type: 'string', example: 'Lead Machine Learning Engineer' },
                description: { type: 'string' },
                requirements: { type: 'string' },
                benefits: { type: 'string' },
                location: { type: 'string', example: 'San Francisco, CA' },
                workplaceType: { type: 'string', enum: ['ON_SITE', 'REMOTE', 'HYBRID'] },
                employmentType: { type: 'string', default: 'FULL_TIME' },
                isInternalOnly: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Job posting created' },
        400: { description: 'Requisition not approved or validation error' },
      },
    },
  },
  '/api/v1/job-postings/{id}': {
    get: {
      tags: ['Recruitment - Job Postings'],
      summary: 'Get job posting by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Job posting details' },
        404: { description: 'Job posting not found' },
      },
    },
    patch: {
      tags: ['Recruitment - Job Postings'],
      summary: 'Update job posting',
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
                description: { type: 'string' },
                location: { type: 'string' },
                status: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Job posting updated' },
      },
    },
  },
  '/api/v1/job-postings/{id}/publish': {
    post: {
      tags: ['Recruitment - Job Postings'],
      summary: 'Publish or pause job posting',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['publish'],
              properties: {
                publish: { type: 'boolean', example: true },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Job posting publish status updated' },
      },
    },
  },
};

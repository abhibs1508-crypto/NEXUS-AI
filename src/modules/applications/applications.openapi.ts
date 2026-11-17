export const applicationsOpenApi = {
  '/api/v1/applications': {
    get: {
      tags: ['Recruitment - ATS Pipeline & Applications'],
      summary: 'List job applications',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'requisitionId', in: 'query', schema: { type: 'string' } },
        { name: 'candidateId', in: 'query', schema: { type: 'string' } },
        { name: 'stage', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated job applications' },
      },
    },
    post: {
      tags: ['Recruitment - ATS Pipeline & Applications'],
      summary: 'Submit candidate application into ATS pipeline',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId', 'requisitionId'],
              properties: {
                candidateId: { type: 'string', format: 'uuid' },
                requisitionId: { type: 'string', format: 'uuid' },
                jobPostingId: { type: 'string', format: 'uuid' },
                rating: { type: 'number', minimum: 1, maximum: 5 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Application created and matched against job profile' },
        409: { description: 'Application already exists for candidate and requisition' },
      },
    },
  },
  '/api/v1/applications/pipeline-board': {
    get: {
      tags: ['Recruitment - ATS Pipeline & Applications'],
      summary: 'Get Kanban pipeline board grouped by ATS stage',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'requisitionId', in: 'query', schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Kanban stage columns with application cards' },
      },
    },
  },
  '/api/v1/applications/{id}': {
    get: {
      tags: ['Recruitment - ATS Pipeline & Applications'],
      summary: 'Get application details with full stage history, assessments, and interviews',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Full application details' },
        404: { description: 'Application not found' },
      },
    },
  },
  '/api/v1/applications/{id}/advance': {
    post: {
      tags: ['Recruitment - ATS Pipeline & Applications'],
      summary: 'Advance application stage in ATS pipeline',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['stageType'],
              properties: {
                stageType: { type: 'string', enum: ['SOURCED', 'APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED'] },
                stageName: { type: 'string', example: 'Technical Screen Passed' },
                notes: { type: 'string', example: 'Candidate scored high on algorithms assessment.' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Stage advanced successfully' },
      },
    },
  },
  '/api/v1/applications/{id}/reject': {
    post: {
      tags: ['Recruitment - ATS Pipeline & Applications'],
      summary: 'Reject application',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['rejectionReason'],
              properties: {
                rejectionReason: { type: 'string', example: 'Candidate does not meet core Kubernetes requirements.' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Application rejected' },
      },
    },
  },
};

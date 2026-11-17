export const internalMobilityOpenApi = {
  '/api/v1/internal-mobility/postings': {
    get: {
      tags: ['Recruitment - Internal Mobility & Career Moves'],
      summary: 'List active internal job postings',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'List of internal postings' },
      },
    },
    post: {
      tags: ['Recruitment - Internal Mobility & Career Moves'],
      summary: 'Configure internal job posting with tenure and performance requirements',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['jobPostingId'],
              properties: {
                jobPostingId: { type: 'string', format: 'uuid' },
                minTenureMonths: { type: 'integer', default: 6 },
                minPerformanceRating: { type: 'number', default: 3.0 },
                requiresManagerApproval: { type: 'boolean', default: true },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Internal job posting configured' },
      },
    },
  },
  '/api/v1/internal-mobility/apply': {
    post: {
      tags: ['Recruitment - Internal Mobility & Career Moves'],
      summary: 'Apply internally for a job posting (verifies tenure & requirements)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['internalPostingId'],
              properties: {
                internalPostingId: { type: 'string', format: 'uuid' },
                coverLetter: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Internal application submitted' },
      },
    },
  },
  '/api/v1/internal-mobility/applications/{id}/manager-approval': {
    post: {
      tags: ['Recruitment - Internal Mobility & Career Moves'],
      summary: 'Manager approves or rejects internal application',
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
                approved: { type: 'boolean' },
                notes: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Manager approval recorded' },
      },
    },
  },
  '/api/v1/internal-mobility/career-moves': {
    post: {
      tags: ['Recruitment - Internal Mobility & Career Moves'],
      summary: 'Record employee career move (Promotion, Transfer, Department Change)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'moveType', 'toDepartmentId', 'toDesignationId', 'effectiveDate'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                moveType: { type: 'string', enum: ['PROMOTION', 'LATERAL_TRANSFER', 'DEPARTMENT_CHANGE', 'INTERNATIONAL_RELOCATION'] },
                fromDepartmentId: { type: 'string', format: 'uuid' },
                toDepartmentId: { type: 'string', format: 'uuid' },
                fromDesignationId: { type: 'string', format: 'uuid' },
                toDesignationId: { type: 'string', format: 'uuid' },
                effectiveDate: { type: 'string', format: 'date-time' },
                notes: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Career move recorded and employee profile updated' },
      },
    },
    get: {
      tags: ['Recruitment - Internal Mobility & Career Moves'],
      summary: 'List historical career moves',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'employeeId', in: 'query', schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'List of career moves' },
      },
    },
  },
};

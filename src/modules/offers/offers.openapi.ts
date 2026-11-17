export const offersOpenApi = {
  '/api/v1/offers': {
    get: {
      tags: ['Recruitment - Job Offers & Approvals'],
      summary: 'List job offers',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'applicationId', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated job offers' },
      },
    },
    post: {
      tags: ['Recruitment - Job Offers & Approvals'],
      summary: 'Draft and submit job offer for multi-tier approval',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['applicationId', 'baseSalary', 'designationTitle', 'targetJoiningDate', 'expiryDate'],
              properties: {
                applicationId: { type: 'string', format: 'uuid' },
                baseSalary: { type: 'number', example: 155000 },
                variableBonus: { type: 'number', example: 25000 },
                signingBonus: { type: 'number', example: 10000 },
                stockOptions: { type: 'number', example: 50000 },
                designationTitle: { type: 'string', example: 'Principal AI Architect' },
                targetJoiningDate: { type: 'string', format: 'date-time' },
                expiryDate: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Offer created with compensation guard analysis and acceptance prediction' },
        400: { description: 'Offer exceeds requisition budget cap' },
      },
    },
  },
  '/api/v1/offers/{id}/approve': {
    post: {
      tags: ['Recruitment - Job Offers & Approvals'],
      summary: 'Approve or reject job offer in multi-tier workflow',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['status'],
              properties: {
                status: { type: 'string', enum: ['APPROVED', 'REJECTED'] },
                comments: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Approval step recorded' },
      },
    },
  },
  '/api/v1/offers/{id}/extend': {
    post: {
      tags: ['Recruitment - Job Offers & Approvals'],
      summary: 'Extend approved job offer to candidate',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Offer extended to candidate' },
      },
    },
  },
  '/api/v1/offers/{id}/respond': {
    post: {
      tags: ['Recruitment - Job Offers & Approvals'],
      summary: 'Record candidate acceptance or decline of offer',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['status'],
              properties: {
                status: { type: 'string', enum: ['ACCEPTED', 'DECLINED'] },
                comments: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Offer response recorded' },
      },
    },
  },
};

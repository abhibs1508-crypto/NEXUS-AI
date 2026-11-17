export const certificationsOpenApi = {
  '/api/v1/certifications': {
    get: {
      tags: ['Learning - Certifications'],
      summary: 'List catalog certifications',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Certifications list' },
      },
    },
    post: {
      tags: ['Learning - Certifications'],
      summary: 'Create certification in catalog (certification.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'NEXUS Certified Cloud Architect' },
                code: { type: 'string', example: 'CERT-CCA' },
                issuer: { type: 'string', enum: ['INTERNAL', 'EXTERNAL_VENDOR', 'INDUSTRY_BODY'] },
                validityMonths: { type: 'integer', default: 24 },
                passingScore: { type: 'number', default: 80 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Certification created' },
      },
    },
  },
  '/api/v1/certifications/my': {
    get: {
      tags: ['Learning - Certifications'],
      summary: 'Get current user certifications',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Employee certifications list' },
      },
    },
  },
  '/api/v1/certifications/expiring': {
    get: {
      tags: ['Learning - Certifications'],
      summary: 'Get certifications expiring within 30 days (certification.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Expiring certifications' },
      },
    },
  },
  '/api/v1/certifications/issue': {
    post: {
      tags: ['Learning - Certifications'],
      summary: 'Issue certification to employee (certification.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['certificationId', 'employeeId'],
              properties: {
                certificationId: { type: 'string', format: 'uuid' },
                employeeId: { type: 'string', format: 'uuid' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Certification issued' },
      },
    },
  },
  '/api/v1/certifications/verify/{certificateNumber}': {
    get: {
      tags: ['Learning - Certifications'],
      summary: 'Verify authenticity and expiry of certificate number',
      parameters: [{ name: 'certificateNumber', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Verification result' },
        404: { description: 'Invalid certificate' },
      },
    },
  },
  '/api/v1/certifications/{id}': {
    get: {
      tags: ['Learning - Certifications'],
      summary: 'Get certification catalog entry by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Certification catalog item' },
      },
    },
  },
  '/api/v1/certifications/{id}/renew': {
    post: {
      tags: ['Learning - Certifications'],
      summary: 'Renew employee certification (certification.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Employee certification renewed' },
      },
    },
  },
};

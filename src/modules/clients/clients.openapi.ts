export const clientsOpenApiPaths = {
  '/clients': {
    get: {
      tags: ['Client Management'],
      summary: 'List clients with pagination and search',
      description: 'Retrieves all organization clients with contract values, primary contacts, and assigned account manager. Requires feature flags HRMS and WORKFORCE.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'industry', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated list of clients' },
        403: { description: 'Forbidden - Insufficient permissions or feature flag disabled' },
      },
    },
    post: {
      tags: ['Client Management'],
      summary: 'Create client account',
      description: 'Creates a new enterprise client account with contract value and optional assigned account manager. Requires feature flags HRMS and WORKFORCE.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'Acme Corporation' },
                industry: { type: 'string', example: 'FinTech' },
                website: { type: 'string', example: 'https://acme.com' },
                contractValue: { type: 'number', example: 250000 },
                accountManagerId: { type: 'string', format: 'uuid' },
                status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'LEAD', 'CHURNED'], default: 'ACTIVE' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Client account created successfully' },
        409: { description: 'Client already exists' },
      },
    },
  },
  '/clients/{id}': {
    get: {
      tags: ['Client Management'],
      summary: 'Get client details by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Client details with contacts and projects' },
        404: { description: 'Client not found' },
      },
    },
    patch: {
      tags: ['Client Management'],
      summary: 'Update client details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                industry: { type: 'string' },
                website: { type: 'string' },
                contractValue: { type: 'number' },
                accountManagerId: { type: 'string', format: 'uuid', nullable: true },
                status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'LEAD', 'CHURNED'] },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Client updated successfully' },
        404: { description: 'Client not found' },
      },
    },
  },
  '/clients/{id}/contacts': {
    post: {
      tags: ['Client Management'],
      summary: 'Add contact person to client',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'email'],
              properties: {
                name: { type: 'string', example: 'Jane Doe' },
                email: { type: 'string', format: 'email', example: 'jane.doe@acme.com' },
                phone: { type: 'string', example: '+1-555-0199' },
                designation: { type: 'string', example: 'VP of Technology' },
                isPrimary: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Contact added successfully' },
        404: { description: 'Client not found' },
      },
    },
  },
};

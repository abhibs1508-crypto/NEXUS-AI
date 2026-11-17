export const candidatesOpenApi = {
  '/api/v1/candidates': {
    get: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'List candidates',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'source', in: 'query', schema: { type: 'string' } },
        { name: 'isBlacklisted', in: 'query', schema: { type: 'boolean' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated candidates list' },
      },
    },
    post: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Create candidate profile',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['firstName', 'lastName', 'email'],
              properties: {
                firstName: { type: 'string', example: 'Eleanor' },
                lastName: { type: 'string', example: 'Vance' },
                email: { type: 'string', format: 'email', example: 'eleanor.vance@ai-nexus.dev' },
                phone: { type: 'string', example: '+1-555-0199' },
                headline: { type: 'string', example: 'Staff Distributed Systems Engineer' },
                experienceYears: { type: 'number', example: 8.5 },
                skills: { type: 'array', items: { type: 'string' }, example: ['TypeScript', 'Kubernetes', 'Go'] },
                source: { type: 'string', enum: ['CAREER_PORTAL', 'LINKEDIN', 'REFERRAL', 'AGENCY', 'INTERNAL', 'DIRECT_SOURCING', 'CAMPUS'] },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Candidate created' },
        409: { description: 'Candidate with email already exists' },
      },
    },
  },
  '/api/v1/candidates/{id}': {
    get: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Get candidate by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Candidate details' },
        404: { description: 'Candidate not found' },
      },
    },
    patch: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Update candidate profile',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                matchScore: { type: 'number' },
                isBlacklisted: { type: 'boolean' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Candidate updated' },
      },
    },
  },
  '/api/v1/candidates/{id}/timeline': {
    get: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Get candidate activity timeline',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Chronological candidate activity timeline' },
        404: { description: 'Candidate not found' },
      },
    },
  },
  '/api/v1/candidates/{id}/messages': {
    post: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Send communication message to candidate',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['channel', 'body'],
              properties: {
                channel: { type: 'string', enum: ['EMAIL', 'SMS', 'WHATSAPP', 'CALL_NOTE'] },
                type: { type: 'string', enum: ['INTERVIEW_INVITE', 'OFFER_LETTER', 'STATUS_UPDATE', 'ASSESSMENT_INVITE', 'REJECTION_NOTICE', 'GENERAL'] },
                subject: { type: 'string', example: 'Interview Invitation with NEXUS AI' },
                body: { type: 'string', example: 'We would love to invite you to interview for the Staff Engineer position.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Candidate message sent' },
      },
    },
    get: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Get communication history for candidate',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Candidate messages history' },
      },
    },
  },
  '/api/v1/candidates/templates': {
    get: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'List communication templates',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'List of communication templates' },
      },
    },
    post: {
      tags: ['Recruitment - Candidates & Communications'],
      summary: 'Create communication template',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'code', 'channel', 'type', 'bodyTemplate'],
              properties: {
                name: { type: 'string', example: 'Standard Interview Invite' },
                code: { type: 'string', example: 'INT_INVITE_DEFAULT' },
                channel: { type: 'string', enum: ['EMAIL', 'SMS', 'WHATSAPP', 'CALL_NOTE'] },
                type: { type: 'string', enum: ['INTERVIEW_INVITE', 'OFFER_LETTER', 'STATUS_UPDATE', 'ASSESSMENT_INVITE', 'REJECTION_NOTICE', 'GENERAL'] },
                subject: { type: 'string' },
                bodyTemplate: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Template created' },
      },
    },
  },
};

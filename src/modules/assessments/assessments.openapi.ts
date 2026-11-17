export const assessmentsOpenApi = {
  '/api/v1/assessments/templates': {
    get: {
      tags: ['Recruitment - Assessment Engine'],
      summary: 'List assessment templates',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'List of assessment templates' },
      },
    },
    post: {
      tags: ['Recruitment - Assessment Engine'],
      summary: 'Create assessment template (Coding, MCQ, Aptitude, Behavioral, Language)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'type'],
              properties: {
                title: { type: 'string', example: 'Senior TypeScript & Node.js Evaluation' },
                type: { type: 'string', enum: ['CODING', 'TECHNICAL_MCQ', 'APTITUDE', 'BEHAVIORAL', 'LANGUAGE'] },
                durationMinutes: { type: 'integer', default: 60 },
                passingScore: { type: 'number', default: 70 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Assessment template created' },
      },
    },
  },
  '/api/v1/assessments/templates/{templateId}/questions': {
    post: {
      tags: ['Recruitment - Assessment Engine'],
      summary: 'Add question to assessment template',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'templateId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['questionType', 'questionText'],
              properties: {
                questionType: { type: 'string', enum: ['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'CODING_CHALLENGE', 'TEXT_ESSAY'] },
                questionText: { type: 'string' },
                options: { type: 'array', items: { type: 'object' } },
                correctAnswer: { type: 'string' },
                points: { type: 'number', default: 10 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Question added' },
      },
    },
  },
  '/api/v1/assessments/invite': {
    post: {
      tags: ['Recruitment - Assessment Engine'],
      summary: 'Invite candidate to take an assessment',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['applicationId', 'templateId'],
              properties: {
                applicationId: { type: 'string', format: 'uuid' },
                templateId: { type: 'string', format: 'uuid' },
                expiresInDays: { type: 'integer', default: 7 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Candidate invited with unique token' },
      },
    },
  },
  '/api/v1/assessments/{id}/submit': {
    post: {
      tags: ['Recruitment - Assessment Engine'],
      summary: 'Submit candidate assessment attempt and trigger automated grading',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['answers'],
              properties: {
                answers: { type: 'object' },
                codeSubmissions: { type: 'object' },
                timeSpentSeconds: { type: 'integer' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Grading result with composite score, breakdowns, and pass/fail' },
      },
    },
  },
};

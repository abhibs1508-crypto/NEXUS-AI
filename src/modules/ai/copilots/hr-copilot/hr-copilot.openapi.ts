export const hrCopilotOpenApi = {
  '/ai/hr-copilot/chat': {
    post: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Conversational HR Copilot Q&A with RAG Grounding',
      description: 'Engages with the HR Copilot using local Ollama Qwen2.5:7b, RAG vector retrieval, intent classification, and verified citations.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['query'],
              properties: {
                query: { type: 'string', example: 'What is the company leave policy for paternity leave?' },
                conversationId: { type: 'string', format: 'uuid', example: '11111111-2222-3333-4444-555555555555' },
                targetCollection: { type: 'string', example: 'policies' },
                maxTokens: { type: 'integer', default: 2000 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Grounded copilot response with citations and confidence score' },
        400: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden / Feature flag disabled' },
      },
    },
  },
  '/ai/hr-copilot/employee-summary': {
    post: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Generate comprehensive multi-module employee profile summary',
      description: 'Synthesizes HRMS records, performance goals, 360 reviews, LMS courses, certifications, and peer recognitions into an executive summary.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId'],
              properties: {
                employeeId: { type: 'string', example: 'EMP-00123' },
                includePrivateNotes: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Structured employee summary with metrics, strengths, and risk areas' },
        404: { description: 'Employee not found' },
      },
    },
  },
  '/ai/hr-copilot/development-plan': {
    post: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Generate tailored 30-60-90 day professional development plan',
      description: 'Creates measurable career milestones, action items, recommended courses, and certification roadmaps.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                employeeId: { type: 'string', example: 'EMP-00123' },
                roleTitle: { type: 'string', example: 'Software Engineer' },
                targetRole: { type: 'string', example: 'Senior Tech Lead' },
                timeframes: { type: 'array', items: { type: 'string' }, example: ['30_DAYS', '60_DAYS', '90_DAYS'] },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Development plan generated with milestones and competency targets' },
      },
    },
  },
  '/ai/hr-copilot/training-recommendations': {
    post: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Recommend prioritized corporate training courses',
      description: 'Analyzes skill baselines and business requirements to generate prioritized learning courses with expected outcomes.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                employeeId: { type: 'string', example: 'EMP-00123' },
                departmentId: { type: 'string' },
                targetSkill: { type: 'string', example: 'Cloud Architecture' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Training recommendations generated' },
      },
    },
  },
  '/ai/hr-copilot/history': {
    get: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Get user conversation history with HR Copilot',
      description: 'Retrieves previous conversation sessions, timestamps, and message previews for the authenticated user.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
      ],
      responses: {
        200: { description: 'Conversation history retrieved' },
      },
    },
  },
  '/ai/hr-copilot/suggestions': {
    get: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Get curated auto-suggestions for HR Copilot',
      description: 'Provides quick-start prompt suggestions across policy questions, talent summaries, analytics, and development planning.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Auto-suggestions returned' },
      },
    },
  },
  '/ai/hr-copilot/feedback': {
    post: {
      tags: ['HR Copilot — Workforce AI Assistant'],
      summary: 'Submit rating and feedback on an AI message',
      description: 'Enables users to provide 1-5 star ratings and qualitative comments on Copilot responses for continuous alignment.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['messageId', 'rating'],
              properties: {
                messageId: { type: 'string', format: 'uuid' },
                rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                comments: { type: 'string', example: 'Accurate policy citation and very helpful summary.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Feedback submitted successfully' },
      },
    },
  },
};

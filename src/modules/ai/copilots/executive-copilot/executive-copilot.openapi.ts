export const executiveCopilotOpenApi = {
  '/ai/executive-copilot/chat': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Conversational Executive Workforce Assistant with Intent Routing',
      description:
        'Engages with the unified Executive Workforce Copilot, dynamically routing queries across organization health, workforce risk, attrition analytics, promotion pipeline, and succession strategy with grounded enterprise evidence.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['query'],
              properties: {
                query: { type: 'string', example: 'What is our current organizational health score and primary attrition exposure?' },
                conversationId: { type: 'string', format: 'uuid', example: '11111111-2222-3333-4444-555555555555' },
                maxTokens: { type: 'integer', default: 2000 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Grounded executive briefing with supporting telemetry, risk analysis, recommended actions, and business impact' },
        422: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden / Feature flag disabled' },
      },
    },
  },
  '/ai/executive-copilot/dashboard': {
    get: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Executive Real-Time Telemetry Dashboard Metrics',
      description: 'Retrieves unified executive dashboard KPIs including organization health score, attrition index, promotion pipeline index, and succession coverage percentage.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Executive dashboard KPIs and department health rankings' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
  },
  '/ai/executive-copilot/organization-health': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Organization Health Diagnostics',
      description: 'Generates composite organization health score and breakdown across engagement, sentiment, learning, and leadership indices.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                departmentId: { type: 'string', example: 'dept-uuid-1' },
                includeObservations: { type: 'boolean', default: true },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Organization health snapshot with department scores and improvement priorities' },
      },
    },
  },
  '/ai/executive-copilot/workforce-risk': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Workforce Risk & Exposure Assessment',
      description: 'Synthesizes enterprise-wide workforce risk across attrition exposure, succession deficit, skill vulnerability, and burnout signals.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                minRiskScore: { type: 'number', minimum: 0, maximum: 100, default: 0 },
                departmentId: { type: 'string', example: 'dept-uuid-1' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Workforce risk score, tier, and mitigation roadmap' },
      },
    },
  },
  '/ai/executive-copilot/talent-gap': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Talent Gap & Competency Architecture Analysis',
      description: 'Evaluates required vs missing organizational skills and generates strategic hiring and corporate upskilling recommendations.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                departmentId: { type: 'string', example: 'dept-uuid-1' },
                targetRole: { type: 'string', example: 'Staff AI Engineer' },
                horizonMonths: { type: 'integer', default: 12 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Talent gap analysis with hiring and learning intervention plans' },
      },
    },
  },
  '/ai/executive-copilot/succession': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Executive Succession & Continuity Analytics',
      description: 'Evaluates executive bench strength rating, leadership coverage percentage, and critical designation pipeline status.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                departmentId: { type: 'string', example: 'dept-uuid-1' },
                criticalOnly: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Executive succession pipeline status and coverage percentage' },
      },
    },
  },
  '/ai/executive-copilot/promotion-pipeline': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Promotion Pipeline Forecast',
      description: 'Aggregates promotion-ready and near-ready talent counts across the organization and provides career mobility forecasts.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                departmentId: { type: 'string', example: 'dept-uuid-1' },
                readinessTier: { type: 'string', example: 'PROMOTION_READY' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Promotion pipeline forecast and top-ranked candidates' },
      },
    },
  },
  '/ai/executive-copilot/strategy': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Strategic Workforce Recommendations',
      description: 'Formulates domain-specific strategic workforce plans with estimated ROI, implementation horizon, and resource requirements.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                domain: {
                  type: 'string',
                  enum: [
                    'TALENT_ACQUISITION',
                    'RETENTION_MITIGATION',
                    'LEADERSHIP_SUCCESSION',
                    'UPSKILLING_REDEPLOYMENT',
                    'ORGANIZATION_DESIGN',
                  ],
                  default: 'ORGANIZATION_DESIGN',
                },
                strategicObjective: { type: 'string', example: 'Accelerate AI engineering velocity and reduce turnover' },
                horizon: { type: 'string', enum: ['SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM'], default: 'MEDIUM_TERM' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Strategic workforce recommendation with estimated ROI and resource needs' },
      },
    },
  },
  '/ai/executive-copilot/history': {
    get: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Executive Inquiry History',
      description: 'Retrieves historical executive queries and decision intelligence outputs.',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 20 },
          description: 'Maximum queries to return',
        },
      ],
      responses: {
        200: { description: 'Historical executive inquiries' },
      },
    },
  },
  '/ai/executive-copilot/feedback': {
    post: {
      tags: ['Executive Workforce Copilot — Leadership Intelligence Platform'],
      summary: 'Submit Executive Copilot Feedback',
      description: 'Records executive feedback and ratings on copilot answers for alignment auditing.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['queryId', 'rating'],
              properties: {
                queryId: { type: 'string', format: 'uuid', example: '11111111-2222-3333-4444-555555555555' },
                rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                comments: { type: 'string', example: 'Board presentation briefing aligned with quarterly OKRs.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Executive feedback recorded successfully' },
        404: { description: 'Query not found' },
        422: { description: 'Validation error' },
      },
    },
  },
};

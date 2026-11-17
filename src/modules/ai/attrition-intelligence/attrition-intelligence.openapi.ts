export const attritionIntelligenceOpenApi = {
  '/ai/attrition-intelligence/assess': {
    post: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Multi-Module Attrition Flight Risk Assessment',
      description:
        'Evaluates employee flight risk across 8 dimensions: Engagement (25%), Sentiment (20%), Recognition (10%), Learning Activity (10%), Career Growth (10%), Performance Change (10%), Attendance & Leave (10%), and Promotion Readiness (5%), grounded via RAG and enterprise records.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId'],
              properties: {
                employeeId: { type: 'string', example: 'emp-uuid-1' },
                overrideWeights: {
                  type: 'object',
                  additionalProperties: { type: 'number' },
                  example: { engagement: 0.25, sentiment: 0.2, recognition: 0.1, learning: 0.1, career: 0.1, performance: 0.1, attendance: 0.1, promotion: 0.05 },
                },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Attrition assessment with flight risk scores, positive/negative indicators, recommended actions, and citations' },
        404: { description: 'Employee not found' },
        422: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden / Feature flag disabled' },
      },
    },
  },
  '/ai/attrition-intelligence/employee/{id}': {
    get: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Get Latest Attrition Assessment by Employee',
      description: 'Retrieves the most recent attrition flight risk evaluation for a specified employee.',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Employee ID or employee code',
        },
      ],
      responses: {
        200: { description: 'Latest attrition assessment details' },
        404: { description: 'No attrition assessment found for employee' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
  },
  '/ai/attrition-intelligence/retention-plan': {
    post: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Proactive Retention Plan Generator',
      description: 'Generates prioritized retention recommendations across compensation calibration, leadership coaching, career advancement roadmaps, and learning opportunities.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId'],
              properties: {
                employeeId: { type: 'string', example: 'emp-uuid-1' },
                targetUrgency: { type: 'string', enum: ['IMMEDIATE', 'HIGH', 'MEDIUM', 'LOW'], default: 'HIGH' },
                focusAreas: { type: 'array', items: { type: 'string' }, example: ['COMPENSATION', 'CAREER_PROGRESSION'] },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Personalized retention strategy and actionable interventions' },
        404: { description: 'Employee not found' },
      },
    },
  },
  '/ai/attrition-intelligence/department-risk': {
    post: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Department-Wide Attrition Risk Analytics',
      description: 'Computes department or company-wide flight risk distribution, identifies top flight-risk talent, and calculates retention success metrics.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                departmentId: { type: 'string', example: 'dept-uuid-1' },
                minRiskScore: { type: 'number', minimum: 0, maximum: 100, default: 0 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Department flight risk analytics, distribution tiers, and top-risk talent roster' },
      },
    },
  },
  '/ai/attrition-intelligence/interventions': {
    post: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Create Retention Intervention',
      description: 'Records and assigns an actionable retention intervention such as a compensation review, leadership coaching, or role transfer.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'interventionType', 'details'],
              properties: {
                employeeId: { type: 'string', example: 'emp-uuid-1' },
                assessmentId: { type: 'string', example: 'assess-uuid-1' },
                interventionType: {
                  type: 'string',
                  enum: [
                    'COMPENSATION_REVIEW',
                    'LEADERSHIP_COACHING',
                    'CAREER_DEVELOPMENT_PLAN',
                    'MENTORING_PROGRAM',
                    'ROLE_CHANGE',
                    'INTERNAL_TRANSFER',
                    'LEARNING_OPPORTUNITY',
                    'MANAGER_1_ON_1',
                  ],
                },
                ownerId: { type: 'string', example: 'hr-user-uuid-1' },
                details: { type: 'string', example: 'Conduct quarterly skip-level stay interview.' },
                dueDate: { type: 'string', format: 'date-time', example: '2026-12-01T00:00:00.000Z' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Retention intervention registered successfully' },
        404: { description: 'Employee not found' },
        422: { description: 'Validation error' },
      },
    },
  },
  '/ai/attrition-intelligence/history': {
    get: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Attrition Assessment History',
      description: 'Retrieves historical attrition evaluations filtered optionally by employee ID.',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'employeeId',
          in: 'query',
          schema: { type: 'string' },
          description: 'Filter by employee ID',
        },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 20 },
          description: 'Maximum records to return',
        },
      ],
      responses: {
        200: { description: 'List of historical attrition assessments' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
  },
  '/ai/attrition-intelligence/feedback': {
    post: {
      tags: ['Attrition Prediction & Retention Intelligence'],
      summary: 'Submit Assessment Feedback',
      description: 'Captures manager or HR reviewer feedback on attrition risk assessments for model alignment.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['assessmentId', 'rating'],
              properties: {
                assessmentId: { type: 'string', format: 'uuid', example: '11111111-2222-3333-4444-555555555555' },
                rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                comments: { type: 'string', example: 'Flight risk indicators accurately captured employee sentiment.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Feedback recorded successfully' },
        404: { description: 'Assessment not found' },
        422: { description: 'Validation error' },
      },
    },
  },
};

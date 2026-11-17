export const promotionIntelligenceOpenApi = {
  '/ai/promotion-intelligence/assess': {
    post: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Multi-Module Promotion Readiness Assessment',
      description:
        'Evaluates an employee across 6 core dimensions: Performance (40%), Learning & Certifications (20%), Recognition & EXP (10%), Engagement & Pulse (10%), Leadership Readiness (10%), and Career Growth (10%), grounded via RAG and enterprise data.',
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
                targetDesignationId: { type: 'string', example: 'desig-uuid-2' },
                overrideWeights: {
                  type: 'object',
                  additionalProperties: { type: 'number' },
                  example: { performance: 0.4, learning: 0.2, recognition: 0.1, engagement: 0.1, leadership: 0.1, career: 0.1 },
                },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Promotion readiness assessment with explainable scores, positive factors, gap areas, and citations' },
        404: { description: 'Employee or designation not found' },
        422: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden / Feature flag disabled' },
      },
    },
  },
  '/ai/promotion-intelligence/employee/{id}': {
    get: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Get Latest Promotion Assessment by Employee',
      description: 'Retrieves the most recent promotion readiness evaluation for a specified employee.',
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
        200: { description: 'Latest promotion assessment details' },
        404: { description: 'No promotion assessment found for employee' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
  },
  '/ai/promotion-intelligence/career-path': {
    post: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Career Path & Growth Progression Generator',
      description: 'Generates structured milestone plans, required certifications, skill requirements, and project opportunities toward target role.',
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
                targetPosition: { type: 'string', example: 'Principal Engineer' },
                targetDepartmentId: { type: 'string', example: 'dept-uuid-1' },
                timelineMonths: { type: 'integer', default: 12, minimum: 1, maximum: 60 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Personalized career roadmap with skill gap remediation and milestones' },
        404: { description: 'Employee not found' },
      },
    },
  },
  '/ai/promotion-intelligence/internal-mobility': {
    post: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Internal Mobility Recommendation Engine',
      description: 'Evaluates employee suitability for cross-functional moves, department transfers, and lateral growth opportunities.',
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
                mobilityType: {
                  type: 'string',
                  enum: ['DEPARTMENT_TRANSFER', 'ROLE_CHANGE', 'CROSS_FUNCTIONAL', 'CAREER_GROWTH'],
                  default: 'ROLE_CHANGE',
                },
                targetDepartmentId: { type: 'string', example: 'dept-uuid-2' },
                targetDesignationId: { type: 'string', example: 'desig-uuid-3' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Internal mobility fit score, rationale, and learning history alignment' },
        404: { description: 'Employee or target department not found' },
      },
    },
  },
  '/ai/promotion-intelligence/succession': {
    post: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Succession Planning & Leadership Bench Strength',
      description: 'Identifies and ranks top internal candidates ready to succeed critical roles, measuring bench strength and coverage.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['targetDesignationId'],
              properties: {
                targetDesignationId: { type: 'string', example: 'desig-uuid-vp' },
                departmentId: { type: 'string', example: 'dept-uuid-eng' },
                minReadinessScore: { type: 'number', minimum: 0, maximum: 100, default: 50 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Ranked successor candidates, replacement readiness, and bench strength rating' },
        404: { description: 'Target designation not found' },
      },
    },
  },
  '/ai/promotion-intelligence/leadership-readiness': {
    post: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Leadership Readiness Assessment',
      description: 'Assesses an employee across leadership program participation, performance consistency, recognition patterns, and mentorship activity.',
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
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Leadership readiness classification, competency breakdown, strengths, and development needs' },
        404: { description: 'Employee not found' },
      },
    },
  },
  '/ai/promotion-intelligence/history': {
    get: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Promotion Assessment History',
      description: 'Retrieves historical promotion evaluations filtered optionally by employee ID.',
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
        200: { description: 'List of historical promotion assessments' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
  },
  '/ai/promotion-intelligence/feedback': {
    post: {
      tags: ['Promotion Readiness & Career Growth Intelligence'],
      summary: 'Submit Assessment Feedback',
      description: 'Captures reviewer feedback and rating for continuous model alignment and validation.',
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
                comments: { type: 'string', example: 'Assessment matches committee review accurately' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Feedback logged successfully' },
        404: { description: 'Assessment not found' },
        422: { description: 'Validation error' },
      },
    },
  },
};

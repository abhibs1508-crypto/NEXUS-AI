export const recruiterCopilotOpenApi = {
  '/ai/recruiter-copilot/chat': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Conversational Recruiter Copilot Q&A with ATS & RAG Grounding',
      description: 'Engages with Recruiter Copilot using local Ollama Qwen2.5:7b, ATS candidate data, job requisitions, and verified citations.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['query'],
              properties: {
                query: { type: 'string', example: 'Summarize top candidate qualifications for Senior Backend Engineer' },
                conversationId: { type: 'string', format: 'uuid', example: '11111111-2222-3333-4444-555555555555' },
                candidateId: { type: 'string', example: 'cand-uuid-1' },
                requisitionId: { type: 'string', example: 'req-uuid-1' },
                targetCollection: { type: 'string', example: 'recruitment' },
                maxTokens: { type: 'integer', default: 2000 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Grounded copilot response with citations and confidence score' },
        422: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden / Feature flag disabled' },
      },
    },
  },
  '/ai/recruiter-copilot/resume-summary': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Resume Intelligence & Candidate Dossier Analysis',
      description: 'Parses candidate resume, extracts skills, analyzes experience, and derives strengths and competency deficits.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId'],
              properties: {
                candidateId: { type: 'string', example: 'cand-uuid-1' },
                resumeText: { type: 'string', example: 'Experienced software engineer...' },
                detailLevel: { type: 'string', enum: ['SUMMARY', 'IN_DEPTH'], default: 'SUMMARY' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Structured candidate summary with skill matrix and experience breakdown' },
        404: { description: 'Candidate not found' },
      },
    },
  },
  '/ai/recruiter-copilot/match-candidate': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Candidate-Job Matching & Fit Scoring',
      description: 'Compares candidate profile against target job requisition, computing match scores (0-100) and identifying skill gaps.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId', 'requisitionId'],
              properties: {
                candidateId: { type: 'string', example: 'cand-uuid-1' },
                requisitionId: { type: 'string', example: 'req-uuid-1' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Match score breakdown, matched skills, missing skills, and fit recommendation' },
        404: { description: 'Candidate or Requisition not found' },
      },
    },
  },
  '/ai/recruiter-copilot/interview-questions': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Tailored Interview Question Generation',
      description: 'Generates structured technical, behavioral, scenario, leadership, and role-specific interview questions based on candidate resume and skill gaps.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId'],
              properties: {
                candidateId: { type: 'string', example: 'cand-uuid-1' },
                requisitionId: { type: 'string', example: 'req-uuid-1' },
                roundType: { type: 'string', enum: ['TECHNICAL', 'BEHAVIORAL', 'MANAGERIAL', 'EXECUTIVE'], default: 'TECHNICAL' },
                focusSkillGaps: { type: 'boolean', default: true },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Structured interview question set with rubric criteria and expected answer notes' },
        404: { description: 'Candidate not found' },
      },
    },
  },
  '/ai/recruiter-copilot/candidate-comparison': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Side-by-Side Candidate Comparison',
      description: 'Performs comparative evaluation across 2-5 shortlisted candidates for a requisition, producing strength and weakness matrices.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateIds'],
              properties: {
                candidateIds: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['cand-uuid-1', 'cand-uuid-2'],
                },
                requisitionId: { type: 'string', example: 'req-uuid-1' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Comparative evaluation matrix, key differentiators, and recommendation' },
        404: { description: 'Candidates not found' },
      },
    },
  },
  '/ai/recruiter-copilot/hiring-recommendation': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Explainable Hiring Decision & Risk Assessment',
      description: 'Synthesizes resume matching, interview evaluations, and risk factors into a formal recommendation (STRONG_HIRE, HIRE, CONSIDER, REJECT).',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId', 'requisitionId'],
              properties: {
                candidateId: { type: 'string', example: 'cand-uuid-1' },
                requisitionId: { type: 'string', example: 'req-uuid-1' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Hiring recommendation with weighted scorecard, risk factors, and next steps' },
        404: { description: 'Candidate or Requisition not found' },
      },
    },
  },
  '/ai/recruiter-copilot/history': {
    get: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Get Recruiter Copilot Conversation History',
      description: 'Lists conversation threads and sessions for the authenticated user.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
      ],
      responses: {
        200: { description: 'Array of user conversation sessions' },
      },
    },
  },
  '/ai/recruiter-copilot/suggestions': {
    get: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Get Curated Recruiter Copilot Starter Prompts',
      description: 'Returns suggested starter queries for talent matching, resume review, and interview intelligence.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Array of suggested prompts' },
      },
    },
  },
  '/ai/recruiter-copilot/feedback': {
    post: {
      tags: ['Recruiter Copilot — Candidate & Talent Intelligence'],
      summary: 'Submit Feedback on Recruiter Copilot Response',
      description: 'Records user 1-5 star ratings and qualitative notes on AI copilot outputs.',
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
                rating: { type: 'integer', minimum: 1, maximum: 5 },
                comments: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Feedback recorded successfully' },
      },
    },
  },
};

export const onboardingOpenApi = {
  '/api/v1/onboarding/convert': {
    post: {
      tags: ['Recruitment - Onboarding & Employee Conversion'],
      summary: 'Convert candidate to active employee (Atomic User, Employee, Salary, and Onboarding provisioning)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['candidateId', 'applicationId', 'departmentId', 'joiningDate', 'baseSalary'],
              properties: {
                candidateId: { type: 'string', format: 'uuid' },
                applicationId: { type: 'string', format: 'uuid' },
                departmentId: { type: 'string', format: 'uuid' },
                designationId: { type: 'string', format: 'uuid' },
                managerId: { type: 'string', format: 'uuid' },
                joiningDate: { type: 'string', format: 'date-time' },
                baseSalary: { type: 'number', example: 145000 },
                totalCompensation: { type: 'number', example: 165000 },
                buddyId: { type: 'string', format: 'uuid' },
                itAdminId: { type: 'string', format: 'uuid' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Candidate converted to employee successfully with EMP-XXXXXX code' },
      },
    },
  },
  '/api/v1/onboarding/workflows': {
    get: {
      tags: ['Recruitment - Onboarding & Employee Conversion'],
      summary: 'List onboarding workflows',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Paginated onboarding workflows' },
      },
    },
  },
  '/api/v1/onboarding/workflows/{id}': {
    get: {
      tags: ['Recruitment - Onboarding & Employee Conversion'],
      summary: 'Get onboarding workflow with tasks and completion progress',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Onboarding workflow details' },
      },
    },
  },
  '/api/v1/onboarding/workflows/{id}/tasks': {
    post: {
      tags: ['Recruitment - Onboarding & Employee Conversion'],
      summary: 'Add task to onboarding checklist',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'dueDate'],
              properties: {
                title: { type: 'string', example: 'Setup Security MFA & Keycard' },
                category: { type: 'string', enum: ['DOCUMENTATION', 'HARDWARE_PROVISIONING', 'SOFTWARE_ACCESS', 'TRAINING_COMPLIANCE', 'TEAM_INTRODUCTION', 'BENEFITS_ENROLLMENT'] },
                assignedRole: { type: 'string', enum: ['CANDIDATE', 'HR', 'IT_ADMIN', 'HIRING_MANAGER', 'BUDDY'] },
                dueDate: { type: 'string', format: 'date-time' },
                requiresDocument: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Onboarding task added' },
      },
    },
  },
  '/api/v1/onboarding/workflows/{id}/tasks/{taskId}/verify': {
    post: {
      tags: ['Recruitment - Onboarding & Employee Conversion'],
      summary: 'Verify and approve onboarding task completion',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        { name: 'taskId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['verified'],
              properties: {
                verified: { type: 'boolean' },
                notes: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Task verified and workflow progress updated' },
      },
    },
  },
};

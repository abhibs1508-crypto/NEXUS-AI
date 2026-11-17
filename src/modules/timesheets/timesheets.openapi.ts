export const timesheetsOpenApiPaths = {
  '/timesheets': {
    get: {
      tags: ['Timesheets & Time Tracking'],
      summary: 'List employee timesheets',
      description: 'Retrieves timesheets with filter options for employeeId, status (DRAFT, SUBMITTED, APPROVED, REJECTED), and date ranges.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'employeeId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'] } },
        { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
        { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
      ],
      responses: {
        200: { description: 'Paginated list of timesheets with hours worked and billable totals' },
      },
    },
    post: {
      tags: ['Timesheets & Time Tracking'],
      summary: 'Create weekly timesheet with project task entries',
      description: 'Initializes a weekly timesheet in DRAFT status with optional line entries. Enforces no duplicate timesheets for the same week.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['weekStartDate', 'weekEndDate'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                weekStartDate: { type: 'string', format: 'date', example: '2026-03-02' },
                weekEndDate: { type: 'string', format: 'date', example: '2026-03-08' },
                entries: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['projectId', 'workDate', 'hoursWorked'],
                    properties: {
                      projectId: { type: 'string', format: 'uuid' },
                      taskId: { type: 'string', format: 'uuid' },
                      workDate: { type: 'string', format: 'date', example: '2026-03-02' },
                      hoursWorked: { type: 'number', example: 8 },
                      billableHours: { type: 'number', example: 7.5 },
                      description: { type: 'string', example: 'Refactored backend microservices' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Timesheet created successfully' },
        409: { description: 'Timesheet already exists for this week' },
      },
    },
  },
  '/timesheets/{id}': {
    get: {
      tags: ['Timesheets & Time Tracking'],
      summary: 'Get timesheet by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Timesheet details with line entries and approver status' },
        404: { description: 'Timesheet not found' },
      },
    },
  },
  '/timesheets/{id}/submit': {
    post: {
      tags: ['Timesheets & Time Tracking'],
      summary: 'Submit timesheet for manager approval',
      description: 'Transitions timesheet from DRAFT to SUBMITTED and sets submittedAt timestamp. Fails if timesheet has no entries.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Timesheet submitted successfully' },
        400: { description: 'Timesheet already submitted or empty' },
        404: { description: 'Timesheet not found' },
      },
    },
  },
  '/timesheets/{id}/approve': {
    post: {
      tags: ['Timesheets & Time Tracking'],
      summary: 'Approve or reject submitted timesheet',
      description: 'Manager review endpoint. Transitions SUBMITTED timesheet to APPROVED or REJECTED. Prevents re-approving.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['approved'],
              properties: {
                approved: { type: 'boolean', example: true },
                rejectionReason: { type: 'string', example: 'Missing work descriptions on Thursday' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Timesheet reviewed successfully' },
        400: { description: 'Invalid timesheet status for approval' },
        404: { description: 'Timesheet not found' },
      },
    },
  },
};

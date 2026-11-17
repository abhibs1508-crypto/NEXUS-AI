import { env } from '../../config/env';
import { salaryComponentsOpenApiPaths } from '../../modules/salary-components/salary-components.openapi';
import { salaryStructuresOpenApiPaths } from '../../modules/salary-structures/salary-structures.openapi';
import { employeeSalaryOpenApiPaths } from '../../modules/employee-salary/employee-salary.openapi';
import { payrollCyclesOpenApiPaths } from '../../modules/payroll-cycles/payroll-cycles.openapi';
import { payrollOpenApiPaths } from '../../modules/payroll/payroll.openapi';
import { payslipsOpenApiPaths } from '../../modules/payslips/payslips.openapi';
import { reimbursementsOpenApiPaths } from '../../modules/reimbursements/reimbursements.openapi';
import { loansOpenApiPaths } from '../../modules/loans/loans.openapi';
import { compensationOpenApiPaths } from '../../modules/compensation/compensation.openapi';
import { goalsOpenApiPaths } from '../../modules/goals/goals.openapi';
import { okrsOpenApiPaths } from '../../modules/okrs/okrs.openapi';
import { kpisOpenApiPaths } from '../../modules/kpis/kpis.openapi';
import { reviewsOpenApiPaths } from '../../modules/reviews/reviews.openapi';
import { feedbackOpenApiPaths } from '../../modules/feedback/feedback.openapi';
import { talentOpenApiPaths } from '../../modules/talent/talent.openapi';
import { performanceOpenApiPaths } from '../../modules/performance/performance.openapi';
import { clientsOpenApiPaths } from '../../modules/clients/clients.openapi';
import { projectsOpenApiPaths } from '../../modules/projects/projects.openapi';
import { tasksOpenApiPaths } from '../../modules/tasks/tasks.openapi';
import { timesheetsOpenApiPaths } from '../../modules/timesheets/timesheets.openapi';
import { resourcesOpenApiPaths } from '../../modules/resources/resources.openapi';
import { utilizationOpenApiPaths } from '../../modules/utilization/utilization.openapi';
import { projectFinanceOpenApiPaths } from '../../modules/project-finance/project-finance.openapi';
import { workforcePlanningOpenApiPaths } from '../../modules/workforce-planning/workforce-planning.openapi';
import { requisitionsOpenApi } from '../../modules/requisitions/requisitions.openapi';
import { jobPostingsOpenApi } from '../../modules/job-postings/job-postings.openapi';
import { candidatesOpenApi } from '../../modules/candidates/candidates.openapi';
import { applicationsOpenApi } from '../../modules/applications/applications.openapi';
import { assessmentsOpenApi } from '../../modules/assessments/assessments.openapi';
import { interviewsOpenApi } from '../../modules/interviews/interviews.openapi';
import { offersOpenApi } from '../../modules/offers/offers.openapi';
import { referralsOpenApi } from '../../modules/referrals/referrals.openapi';
import { talentPoolsOpenApi } from '../../modules/talent-pools/talent-pools.openapi';
import { recruitersOpenApi } from '../../modules/recruiters/recruiters.openapi';
import { internalMobilityOpenApi } from '../../modules/internal-mobility/internal-mobility.openapi';
import { successionOpenApi } from '../../modules/succession/succession.openapi';
import { onboardingOpenApi } from '../../modules/onboarding/onboarding.openapi';
import { hiringAnalyticsOpenApi } from '../../modules/hiring-analytics/hiring-analytics.openapi';
import { coursesOpenApi } from '../../modules/courses/courses.openapi';
import { enrollmentsOpenApi } from '../../modules/enrollments/enrollments.openapi';
import { learningPathsOpenApi } from '../../modules/learning-paths/learning-paths.openapi';
import { certificationsOpenApi } from '../../modules/certifications/certifications.openapi';
import { trainingEventsOpenApi } from '../../modules/training-events/training-events.openapi';
import { skillsIntelligenceOpenApi } from '../../modules/skills-intelligence/skills-intelligence.openapi';
import { leadershipDevelopmentOpenApi } from '../../modules/leadership-development/leadership-development.openapi';
import { learningAnalyticsOpenApi } from '../../modules/learning-analytics/learning-analytics.openapi';
import { documentsOpenApi } from '../../modules/documents/documents.openapi';
import { workflowTemplatesOpenApi } from '../../modules/workflow-templates/workflow-templates.openapi';
import { workflowInstancesOpenApi } from '../../modules/workflow-instances/workflow-instances.openapi';
import { workflowApprovalsOpenApi } from '../../modules/workflow-approvals/workflow-approvals.openapi';
import { workflowEscalationsOpenApi } from '../../modules/workflow-escalations/workflow-escalations.openapi';
import { workflowSlaOpenApi } from '../../modules/workflow-sla/workflow-sla.openapi';
import { workflowRulesOpenApi } from '../../modules/workflow-rules/workflow-rules.openapi';
import { workflowAnalyticsOpenApi } from '../../modules/workflow-analytics/workflow-analytics.openapi';
import { workflowDelegationsOpenApi } from '../../modules/workflow-delegations/workflow-delegations.openapi';

// Sprint 11 Employee Experience Platform (EXP) & Social Collaboration
import { announcementsOpenApi } from '../../modules/announcements/announcements.openapi';
import { companyFeedOpenApi } from '../../modules/company-feed/company-feed.openapi';
import { recognitionOpenApi } from '../../modules/recognition/recognition.openapi';
import { rewardsOpenApi } from '../../modules/rewards/rewards.openapi';
import { employeeSurveysOpenApi } from '../../modules/employee-surveys/employee-surveys.openapi';
import { pulseSurveysOpenApi } from '../../modules/pulse-surveys/pulse-surveys.openapi';
import { engagementOpenApi } from '../../modules/engagement/engagement.openapi';
import { communitiesOpenApi } from '../../modules/communities/communities.openapi';
import { employeeEventsOpenApi } from '../../modules/employee-events/employee-events.openapi';
import { socialReactionsOpenApi } from '../../modules/social-reactions/social-reactions.openapi';
import { employeeFeedbackOpenApi } from '../../modules/employee-feedback/employee-feedback.openapi';
import { employeeSentimentOpenApi } from '../../modules/employee-sentiment/employee-sentiment.openapi';
import { engagementAnalyticsOpenApi } from '../../modules/engagement-analytics/engagement-analytics.openapi';

// Sprint 12 AI Knowledge Layer, Vector Intelligence Platform & Semantic Search
import {
  semanticSearchOpenApi,
  hrCopilotOpenApi,
  recruiterCopilotOpenApi,
  promotionIntelligenceOpenApi,
  attritionIntelligenceOpenApi,
  executiveCopilotOpenApi,
} from '../../modules/ai';


const prefixPaths = (paths: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(paths).map(([path, def]) => [
      path.startsWith(env.API_PREFIX) ? path : `${env.API_PREFIX}${path}`,
      def,
    ])
  );

export const openApiSpecification: Record<string, unknown> = {
  openapi: '3.0.3',
  info: {
    title: 'NEXUS AI — Enterprise People Experience, AI Knowledge Layer & Vector Intelligence Platform API',
    version: '12.1.0',
    description:
      'Production-Grade Multi-Tenant SaaS Backend API featuring Authentication, Refresh Token Rotation, RBAC, Organization Management, User Invitations, Audit Logging, Feature Flags, Organization Settings, Request Tracking, Health Diagnostics, HRMS Core Foundation, HRMS Time & Attendance, Payroll & Workforce Finance, Performance Management & OKRs, Enterprise Project Portfolio Management, Recruitment & Talent Acquisition Suite, Learning Management System (LMS), Enterprise Document Management System (DMS), and Enterprise Workflow Engine (Approval Management Platform, Business Process Orchestration, SLA & Escalation Management).',
    contact: {
      name: 'NEXUS AI Platform Architecture Team',
      email: 'engineering@nexus-ai.io',
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Health', description: 'System, Database & Application Runtime Health Checks' },
    { name: 'Auth', description: 'Registration, Login, Token Rotation, Logout & Password Reset' },
    { name: 'Organizations', description: 'Multi-Tenant Organization Profile & Settings' },
    { name: 'Roles & RBAC', description: 'Role Management & Permission Assignment' },
    { name: 'Users', description: 'User Directory, Invitations & Role Assignment' },
    { name: 'Feature Flags', description: 'Per-Organization SaaS Module Feature Flags' },
    { name: 'Settings', description: 'Organization Localization, Currency & Theme Settings' },
    { name: 'Audit Logs', description: 'Immutable Multi-Tenant Security & Action Audit Trail' },
    { name: 'HRMS - Departments', description: 'Department Hierarchy & Management (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Teams', description: 'Departmental Teams & Team Leads (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Designations', description: 'Job Titles & Career Levels (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Employees', description: 'Employee Directory, Reporting Tree, Skills, Documents & Assets (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Shifts', description: 'Work Shifts, Grace Periods & Shift Utilization Reports (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Holidays', description: 'Holiday Management & Holiday Calendar API (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Attendance', description: 'Check-In/Check-Out, Timezone Calculation, Regularization & Employee Timelines (FeatureFlagKey.HRMS)' },
    { name: 'HRMS - Leaves', description: 'Leave Types, Leave Balances, Leave Requests, Manager Approvals & Leave Calendar (FeatureFlagKey.HRMS)' },
    { name: 'Payroll - Salary Components', description: 'Salary Component Catalog & Calculation Types (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Salary Structures', description: 'Salary Structures & Component Breakdown (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Employee Salary', description: 'Employee Salary Assignment & Revision History (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Payroll Cycles', description: 'Monthly Payroll Cycle Lifecycle (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Payroll Engine', description: 'Dry-Run Preview, Batch Processing, Locking & Audit Mode (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Payslips', description: 'Employee Payslip Viewer & PDF Download Package (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Reimbursements', description: 'Expense Reimbursement Workflow & Payment (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Loans & Advances', description: 'Employee Loans, EMI Deductions & Lifecycle (FeatureFlagKey.PAYROLL)' },
    { name: 'Payroll - Compensation Analytics', description: 'Cost Dashboard, Benchmark Report & Increment Simulator (FeatureFlagKey.PAYROLL)' },
    { name: 'Goals', description: 'Goal Setting, Key Milestones & Progress Tracking (FeatureFlagKey.PERFORMANCE)' },
    { name: 'OKRs', description: 'Quarterly Objectives & Key Results Engine (FeatureFlagKey.PERFORMANCE)' },
    { name: 'KPIs', description: 'Key Performance Indicators & Weighted Scorecard (FeatureFlagKey.PERFORMANCE)' },
    { name: 'Performance Reviews', description: 'Appraisal Cycles, Self-Assessments & Manager Reviews (FeatureFlagKey.PERFORMANCE)' },
    { name: '360 Feedback', description: 'Peer, Upward, and Cross-Functional Multi-Rater Feedback (FeatureFlagKey.PERFORMANCE)' },
    { name: 'Talent Intelligence', description: '9-Box Matrix, Potential Scoring & Attrition Prediction (FeatureFlagKey.PERFORMANCE)' },
    { name: 'Workforce Intelligence', description: 'Organizational Performance Analytics & Promotion Pipeline (FeatureFlagKey.PERFORMANCE)' },
    { name: 'Client Management', description: 'Clients, Contacts & Contract Management (FeatureFlagKey.WORKFORCE)' },
    { name: 'Project Management', description: 'Projects, Health Engine, Milestones & Delivery Dashboard (FeatureFlagKey.WORKFORCE)' },
    { name: 'Task Management', description: 'Tasks, Kanban Board, Comments & File Attachments (FeatureFlagKey.WORKFORCE)' },
    { name: 'Timesheets & Time Tracking', description: 'Weekly Timesheets, Time Entries & Approval Workflow (FeatureFlagKey.WORKFORCE)' },
    { name: 'Resource Management', description: 'Resource Allocations, Capacity Planning, Bench & Skill Matching (FeatureFlagKey.WORKFORCE)' },
    { name: 'Utilization Management', description: 'Utilization Engine & Resource Heatmap (FeatureFlagKey.WORKFORCE)' },
    { name: 'Project Financial Intelligence', description: 'Project Cost Engine, Profitability Engine & Burn Rate Analytics (FeatureFlagKey.WORKFORCE)' },
    { name: 'Workforce Planning & Forecasting', description: 'Workforce Forecasting Engine, Demand Predictions, Skill Gaps & Executive Command Center (FeatureFlagKey.WORKFORCE)' },
    { name: 'Learning - Courses', description: 'Course Catalog, Modules, Content & Quizzes (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Enrollments', description: 'Course Enrollments, Content Progress & Assessments (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Paths', description: 'Sequential Learning Paths & Career Curriculum (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Certifications', description: 'Certifications Catalog, Issuance, Verification & Renewals (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Training Events', description: 'Instructor-Led Training, Webinars & Attendance (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Skills Intelligence', description: 'Skill Gap Engine, Recommendations & Promotion Readiness (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Leadership Development', description: 'Leadership Cohort Programs, Mentorship & Readiness Index (FeatureFlagKey.LEARNING)' },
    { name: 'Learning - Analytics', description: 'Executive LMS Dashboards & Compliance Audit Reports (FeatureFlagKey.LEARNING)' },
    { name: 'Documents - DMS', description: 'Enterprise Document Management System (FeatureFlagKey.DOCUMENT_MANAGEMENT)' },
    { name: 'Documents - Versions', description: 'Document Version Control, Diff & Rollback' },
    { name: 'Documents - Approvals', description: 'Multi-Step Approval Workflows & Review History' },
    { name: 'Documents - Signatures', description: 'Digital Signatures & Cryptographic Verification' },
    { name: 'Documents - Retention', description: 'Retention Governance, Legal Hold & Auto-Purge' },
    { name: 'Documents - Expiry', description: 'Expiry Tracking & Escalation Alerts' },
    { name: 'Documents - Categories', description: 'Document Categories & Taxonomy' },
    { name: 'Documents - Folders', description: 'Document Folder Hierarchy & Navigation' },
    { name: 'Documents - Comments', description: 'Document Comments & Collaboration' },
    { name: 'Documents - Shares', description: 'Secure Document Sharing & Access Tokens' },
    { name: 'Documents - Search', description: 'Enterprise Multi-Attribute Search Engine' },
    { name: 'Documents - Analytics', description: 'Document Storage & Governance Analytics' },
    { name: 'Workflows - Templates', description: 'Workflow Template Designer & Version Control (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - Instances', description: 'Workflow Instance Execution, Routing & Tracking (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - Approvals', description: 'Sequential, Parallel, Weighted & Majority Approvals (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - Escalations', description: 'Multi-Tier Time-Based & Role Escalations (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - SLA', description: 'SLA Rule Policies, Warning Thresholds & Compliance Metrics (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - Rules', description: 'Dynamic Conditional IF-THEN-ELSE Rule Engine (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - Analytics', description: 'Executive Workflow KPIs, Cycle Times & Bottleneck Dashboards (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Workflows - Delegations', description: 'Approver Delegation & Proxy Authority Engine (FeatureFlagKey.WORKFLOW_ENGINE)' },
    { name: 'Announcements', description: 'Enterprise Announcements & Delivery Engine (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Company Feed', description: 'Enterprise Social Collaboration & Interaction Feed (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Recognition', description: 'Peer, Manager & Values-Based Recognition Platform (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Rewards', description: 'Reward Points Wallet & Merchandise Catalog (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Surveys', description: 'Employee Engagement & Satisfaction Surveys (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Pulse Surveys', description: 'Recurring Pulse Surveys & Sentiment Shifts (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Engagement', description: 'Employee & Department Engagement Scoring (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Communities', description: 'Interest, Department & Project Communities (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Events', description: 'Company Town Halls, Workshops & Celebrations (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Social Reactions', description: 'Reaction Metrics & Sentiment Signals (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Feedback', description: 'Employee Feedback Hub & Action Tracking (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Sentiment Analytics', description: 'Sentiment Trends & Department Health (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Engagement Analytics', description: 'Executive Engagement KPIs & eNPS Dashboards (FeatureFlagKey.EMPLOYEE_EXPERIENCE)' },
    { name: 'Executive Workforce Copilot', description: 'Executive Decision Intelligence, Org Health & Strategic Workforce Platform (FeatureFlagKey.HRMS, FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT Access Token in the format: Bearer <token>',
      },
    },
    parameters: {
      XRequestIdHeader: {
        in: 'header',
        name: 'X-Request-Id',
        required: false,
        schema: { type: 'string', format: 'uuid' },
        description: 'Optional client-supplied correlation Request ID',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        required: ['success', 'error'],
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'UNAUTHORIZED' },
              message: { type: 'string', example: 'Authentication required' },
              details: {
                type: 'object',
                additionalProperties: true,
              },
            },
          },
          request_id: {
            type: 'string',
            format: 'uuid',
            example: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
          },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['organizationName', 'firstName', 'lastName', 'email', 'password'],
        properties: {
          organizationName: { type: 'string', example: 'Acme Robotics Inc.' },
          organizationSlug: { type: 'string', example: 'acme-robotics' },
          organizationDomain: { type: 'string', example: 'acmerobotics.com' },
          industry: { type: 'string', example: 'Artificial Intelligence' },
          size: { type: 'string', example: '51-200' },
          firstName: { type: 'string', example: 'Ada' },
          lastName: { type: 'string', example: 'Lovelace' },
          email: { type: 'string', format: 'email', example: 'ada@acmerobotics.com' },
          password: { type: 'string', format: 'password', example: 'StrongPass@2026!' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'ada@acmerobotics.com' },
          password: { type: 'string', format: 'password', example: 'StrongPass@2026!' },
        },
      },
      AuthSuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Login successful' },
          data: {
            type: 'object',
            properties: {
              user: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  email: { type: 'string', example: 'ada@acmerobotics.com' },
                  firstName: { type: 'string', example: 'Ada' },
                  lastName: { type: 'string', example: 'Lovelace' },
                  status: { type: 'string', example: 'ACTIVE' },
                  organization: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', format: 'uuid' },
                      name: { type: 'string', example: 'Acme Robotics Inc.' },
                      slug: { type: 'string', example: 'acme-robotics' },
                    },
                  },
                  roles: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['ORGANIZATION_OWNER'],
                  },
                  permissions: {
                    type: 'array',
                    items: { type: 'string' },
                    example: [
                      'organization.read',
                      'organization.update',
                      'user.create',
                      'user.read',
                      'department.create',
                      'department.read',
                      'team.create',
                      'team.read',
                      'designation.create',
                      'designation.read',
                      'employee.create',
                      'employee.read',
                    ],
                  },
                },
              },
              tokens: {
                type: 'object',
                properties: {
                  accessToken: {
                    type: 'string',
                    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  },
                  refreshToken: {
                    type: 'string',
                    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  },
                  expiresIn: { type: 'string', example: '15m' },
                  refreshExpiresAt: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
          request_id: { type: 'string', format: 'uuid' },
        },
      },
    },
    responses: {
      UnauthorizedError: {
        description: '401 Unauthorized — Missing, invalid, or expired JWT token',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              error: {
                code: 'UNAUTHORIZED',
                message: 'Missing or malformed Authorization header. Expected Bearer <token>',
              },
              request_id: '4f8d2b1c-8122-4a2b-9841-190a8c721122',
            },
          },
        },
      },
      ForbiddenError: {
        description: '403 Forbidden — Insufficient RBAC permission, tenant violation, or disabled Feature Flag',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              error: {
                code: 'FEATURE_DISABLED',
                message: 'HRMS module is not enabled.',
              },
              request_id: '4f8d2b1c-8122-4a2b-9841-190a8c721122',
            },
          },
        },
      },
      ValidationError: {
        description: '422 Unprocessable Entity — Request validation failed',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              error: {
                code: 'VALIDATION_ERROR',
                message: 'Valid email address is required',
                details: {
                  email: ['Valid email address is required'],
                },
              },
              request_id: '4f8d2b1c-8122-4a2b-9841-190a8c721122',
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Overall service health check',
        responses: {
          '200': {
            description: 'Service is healthy',
          },
        },
      },
    },
    '/health/database': {
      get: {
        tags: ['Health'],
        summary: 'Database connectivity health check',
        responses: {
          '200': {
            description: 'Database is reachable',
          },
        },
      },
    },
    '/health/application': {
      get: {
        tags: ['Health'],
        summary: 'Application runtime & memory telemetry health check',
        responses: {
          '200': {
            description: 'Application runtime metrics',
          },
        },
      },
    },
    [`${env.API_PREFIX}/auth/register`]: {
      post: {
        tags: ['Auth'],
        summary: 'Register Organization & Owner User',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Organization and Owner registered',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthSuccessResponse' },
              },
            },
          },
          '422': { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    [`${env.API_PREFIX}/auth/login`]: {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate User & Issue JWT + Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthSuccessResponse' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    [`${env.API_PREFIX}/auth/refresh-token`]: {
      post: {
        tags: ['Auth'],
        summary: 'Rotate Refresh Token & Issue New Token Pair',
        responses: { '200': { description: 'Token rotated' } },
      },
    },
    [`${env.API_PREFIX}/auth/logout`]: {
      post: {
        tags: ['Auth'],
        summary: 'Revoke Current User Session (or All Sessions)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Session revoked' } },
      },
    },
    [`${env.API_PREFIX}/auth/forgot-password`]: {
      post: {
        tags: ['Auth'],
        summary: 'Generate Password Reset Token',
        responses: { '200': { description: 'Reset token generated' } },
      },
    },
    [`${env.API_PREFIX}/auth/reset-password`]: {
      post: {
        tags: ['Auth'],
        summary: 'Reset Password Using Reset Token',
        responses: { '200': { description: 'Password reset completed' } },
      },
    },
    [`${env.API_PREFIX}/auth/accept-invite`]: {
      post: {
        tags: ['Auth'],
        summary: 'Accept Organization Invitation & Activate Account',
        responses: { '200': { description: 'Invitation accepted' } },
      },
    },
    [`${env.API_PREFIX}/auth/me`]: {
      get: {
        tags: ['Auth'],
        summary: 'Get Current Authenticated User Context',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Authenticated user profile' } },
      },
    },
    [`${env.API_PREFIX}/organizations`]: {
      post: {
        tags: ['Organizations'],
        summary: 'Create New Organization (Requires organization.create)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Organization created' } },
      },
    },
    [`${env.API_PREFIX}/organizations/current`]: {
      get: {
        tags: ['Organizations'],
        summary: 'Get Current Tenant Organization (Requires organization.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Current organization details' } },
      },
      patch: {
        tags: ['Organizations'],
        summary: 'Update Current Tenant Organization (Requires organization.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Organization updated' } },
      },
    },
    [`${env.API_PREFIX}/roles`]: {
      get: {
        tags: ['Roles & RBAC'],
        summary: 'List Organization Roles (Requires role.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'List of roles' } },
      },
      post: {
        tags: ['Roles & RBAC'],
        summary: 'Create Custom Role (Requires role.create)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Role created' } },
      },
    },
    [`${env.API_PREFIX}/roles/permissions`]: {
      get: {
        tags: ['Roles & RBAC'],
        summary: 'List All System Permissions (Requires role.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'System permissions catalog' } },
      },
    },
    [`${env.API_PREFIX}/roles/{roleId}/permissions`]: {
      put: {
        tags: ['Roles & RBAC'],
        summary: 'Assign Permissions to Role (Requires permission.assign)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Permissions updated on role' } },
      },
    },
    [`${env.API_PREFIX}/users`]: {
      get: {
        tags: ['Users'],
        summary: 'List Users in Organization (Requires user.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated organization users' } },
      },
      post: {
        tags: ['Users'],
        summary: 'Create Active User in Organization (Requires user.create)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'User created' } },
      },
    },
    [`${env.API_PREFIX}/users/invite`]: {
      post: {
        tags: ['Users'],
        summary: 'Invite User to Organization (Requires user.create)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'User invitation created' } },
      },
    },
    [`${env.API_PREFIX}/users/{userId}/roles`]: {
      put: {
        tags: ['Users'],
        summary: 'Assign Roles to User (Requires user.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'User roles updated' } },
      },
    },
    [`${env.API_PREFIX}/features`]: {
      get: {
        tags: ['Feature Flags'],
        summary: 'Get Organization Feature Flags (Requires organization.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Organization feature flags' } },
      },
    },
    [`${env.API_PREFIX}/features/{featureKey}`]: {
      patch: {
        tags: ['Feature Flags'],
        summary: 'Toggle Organization Feature Flag (Requires organization.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Feature flag updated' } },
      },
    },
    [`${env.API_PREFIX}/settings`]: {
      get: {
        tags: ['Settings'],
        summary: 'Get Organization Settings (organization_settings table)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Organization settings retrieved' } },
      },
      patch: {
        tags: ['Settings'],
        summary: 'Update Organization Settings (organization_settings table)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Organization settings updated' } },
      },
    },
    [`${env.API_PREFIX}/audit-logs`]: {
      get: {
        tags: ['Audit Logs'],
        summary: 'List Organization Audit Logs (Requires organization.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated organization audit logs' } },
      },
    },
    // Sprint 2 HRMS Endpoints
    [`${env.API_PREFIX}/departments`]: {
      get: {
        tags: ['HRMS - Departments'],
        summary: 'List Departments with Pagination, Filtering & Search (department.read)',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Paginated list of departments' },
          '403': { $ref: '#/components/responses/ForbiddenError' },
        },
      },
      post: {
        tags: ['HRMS - Departments'],
        summary: 'Create Department (department.create)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                name: 'Engineering',
                description: 'Core Platform & AI Engineering Department',
                status: 'ACTIVE',
              },
            },
          },
        },
        responses: {
          '201': { description: 'Department created' },
          '403': { $ref: '#/components/responses/ForbiddenError' },
        },
      },
    },
    [`${env.API_PREFIX}/departments/{id}`]: {
      get: {
        tags: ['HRMS - Departments'],
        summary: 'Get Department by ID (department.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Department details' } },
      },
      patch: {
        tags: ['HRMS - Departments'],
        summary: 'Update Department by ID (department.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Department updated' } },
      },
      delete: {
        tags: ['HRMS - Departments'],
        summary: 'Delete Department by ID (department.delete)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Department deleted' } },
      },
    },
    [`${env.API_PREFIX}/teams`]: {
      get: {
        tags: ['HRMS - Teams'],
        summary: 'List Teams with Pagination, Filtering & Search (team.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated list of teams' } },
      },
      post: {
        tags: ['HRMS - Teams'],
        summary: 'Create Team in Department (team.create)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                departmentId: '33333333-3333-4333-8333-333333333333',
                name: 'Autonomous Agents Squad',
                description: 'Builds multi-agent orchestration engines',
                status: 'ACTIVE',
              },
            },
          },
        },
        responses: { '201': { description: 'Team created' } },
      },
    },
    [`${env.API_PREFIX}/teams/{id}`]: {
      get: {
        tags: ['HRMS - Teams'],
        summary: 'Get Team by ID (team.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Team details' } },
      },
      patch: {
        tags: ['HRMS - Teams'],
        summary: 'Update Team by ID (team.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Team updated' } },
      },
      delete: {
        tags: ['HRMS - Teams'],
        summary: 'Delete Team by ID (team.delete)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Team deleted' } },
      },
    },
    [`${env.API_PREFIX}/designations`]: {
      get: {
        tags: ['HRMS - Designations'],
        summary: 'List Designations (designation.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated list of designations' } },
      },
      post: {
        tags: ['HRMS - Designations'],
        summary: 'Create Designation (designation.create)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                title: 'Principal Software Architect',
                level: 8,
                description: 'Technical leadership across platform architecture',
              },
            },
          },
        },
        responses: { '201': { description: 'Designation created' } },
      },
    },
    [`${env.API_PREFIX}/designations/{id}`]: {
      get: {
        tags: ['HRMS - Designations'],
        summary: 'Get Designation by ID (designation.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Designation details' } },
      },
      patch: {
        tags: ['HRMS - Designations'],
        summary: 'Update Designation by ID (designation.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Designation updated' } },
      },
      delete: {
        tags: ['HRMS - Designations'],
        summary: 'Delete Designation by ID (designation.delete)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Designation deleted' } },
      },
    },
    [`${env.API_PREFIX}/employees`]: {
      get: {
        tags: ['HRMS - Employees'],
        summary:
          'Search & Filter Employees by Name, Employee Code, Department, Team, Designation (employee.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated employee directory' } },
      },
      post: {
        tags: ['HRMS - Employees'],
        summary: 'Create Employee with Auto-Generated EMP-XXXXXX Code (employee.create)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                userId: '11111111-1111-4111-8111-111111111111',
                departmentId: '33333333-3333-4333-8333-333333333333',
                teamId: '44444444-4444-4444-8444-444444444444',
                designationId: '55555555-5555-4555-8555-555555555555',
                joiningDate: '2026-10-11T00:00:00.000Z',
                employmentType: 'FULL_TIME',
                status: 'ACTIVE',
              },
            },
          },
        },
        responses: { '201': { description: 'Employee created with EMP-000001 code' } },
      },
    },
    [`${env.API_PREFIX}/employees/{id}`]: {
      get: {
        tags: ['HRMS - Employees'],
        summary: 'Get Employee Profile by ID (employee.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee details' } },
      },
      patch: {
        tags: ['HRMS - Employees'],
        summary: 'Update Employee & Manager Assignment (employee.update)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee updated' } },
      },
      delete: {
        tags: ['HRMS - Employees'],
        summary: 'Delete Employee Profile (employee.delete)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee deleted' } },
      },
    },
    [`${env.API_PREFIX}/employees/{id}/reporting-tree`]: {
      get: {
        tags: ['HRMS - Employees'],
        summary: 'Get Employee Manager Chain & Recursive Reporting Hierarchy Tree (employee.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee reporting hierarchy tree' } },
      },
    },
    [`${env.API_PREFIX}/employees/{id}/skills`]: {
      get: {
        tags: ['HRMS - Employees'],
        summary: 'List Employee Skills (employee.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee skills list' } },
      },
      post: {
        tags: ['HRMS - Employees'],
        summary: 'Add Employee Skill (employee.create / employee.update)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                skillName: 'TypeScript',
                skillLevel: 'EXPERT',
              },
            },
          },
        },
        responses: { '201': { description: 'Skill added to employee' } },
      },
    },
    [`${env.API_PREFIX}/employees/{id}/documents`]: {
      get: {
        tags: ['HRMS - Employees'],
        summary: 'List Employee Documents (employee.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee documents list' } },
      },
      post: {
        tags: ['HRMS - Employees'],
        summary: 'Upload Employee Document via Cloudinary Abstraction',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                documentType: 'OFFER_LETTER',
                fileName: 'ada-offer-letter.pdf',
              },
            },
          },
        },
        responses: { '201': { description: 'Document uploaded' } },
      },
    },
    [`${env.API_PREFIX}/employees/{id}/assets`]: {
      get: {
        tags: ['HRMS - Employees'],
        summary: 'List Assigned Employee Assets (employee.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee assets list' } },
      },
      post: {
        tags: ['HRMS - Employees'],
        summary: 'Assign Hardware/Access Asset to Employee',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                assetName: 'MacBook Pro M4 Max',
                assetSerial: 'SN-MBP-2026-0091',
              },
            },
          },
        },
        responses: { '201': { description: 'Asset assigned to employee' } },
      },
    },
    [`${env.API_PREFIX}/shifts`]: {
      get: {
        tags: ['HRMS - Shifts'],
        summary: 'List Organization Shifts (shift.manage / attendance.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated shifts list' } },
      },
      post: {
        tags: ['HRMS - Shifts'],
        summary: 'Create Shift (shift.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Shift created' } },
      },
    },
    [`${env.API_PREFIX}/shifts/utilization-report`]: {
      get: {
        tags: ['HRMS - Shifts'],
        summary: 'Get Shift Utilization Report (shift.manage / attendance.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Shift utilization analytics report' } },
      },
    },
    [`${env.API_PREFIX}/shifts/{id}`]: {
      get: {
        tags: ['HRMS - Shifts'],
        summary: 'Get Shift by ID',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Shift details' } },
      },
      patch: {
        tags: ['HRMS - Shifts'],
        summary: 'Update Shift by ID (shift.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Shift updated' } },
      },
      delete: {
        tags: ['HRMS - Shifts'],
        summary: 'Delete Shift by ID (shift.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Shift deleted' } },
      },
    },
    [`${env.API_PREFIX}/holidays`]: {
      get: {
        tags: ['HRMS - Holidays'],
        summary: 'List Holidays (holiday.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated holidays list' } },
      },
      post: {
        tags: ['HRMS - Holidays'],
        summary: 'Create Holiday (holiday.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Holiday created' } },
      },
    },
    [`${env.API_PREFIX}/holidays/calendar`]: {
      get: {
        tags: ['HRMS - Holidays'],
        summary: 'Get Annual Holiday Calendar Grouped by Month (holiday.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Annual holiday calendar' } },
      },
    },
    [`${env.API_PREFIX}/holidays/{id}`]: {
      get: {
        tags: ['HRMS - Holidays'],
        summary: 'Get Holiday by ID (holiday.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Holiday details' } },
      },
      patch: {
        tags: ['HRMS - Holidays'],
        summary: 'Update Holiday by ID (holiday.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Holiday updated' } },
      },
      delete: {
        tags: ['HRMS - Holidays'],
        summary: 'Delete Holiday by ID (holiday.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Holiday deleted' } },
      },
    },
    [`${env.API_PREFIX}/attendance/check-in`]: {
      post: {
        tags: ['HRMS - Attendance'],
        summary: 'Employee Daily Check-In (attendance.checkin)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Checked in successfully' } },
      },
    },
    [`${env.API_PREFIX}/attendance/check-out`]: {
      post: {
        tags: ['HRMS - Attendance'],
        summary: 'Employee Daily Check-Out with Auto Work/Overtime Calculation (attendance.checkin)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Checked out successfully' } },
      },
    },
    [`${env.API_PREFIX}/attendance/me`]: {
      get: {
        tags: ['HRMS - Attendance'],
        summary: 'Get Current Employee Attendance Logs (attendance.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Personal attendance logs' } },
      },
    },
    [`${env.API_PREFIX}/attendance`]: {
      get: {
        tags: ['HRMS - Attendance'],
        summary: 'List & Filter Organization Attendance Logs (attendance.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated attendance logs' } },
      },
    },
    [`${env.API_PREFIX}/attendance/timeline/{employeeId}`]: {
      get: {
        tags: ['HRMS - Attendance'],
        summary: 'Get Employee Attendance Timeline with Auto Holiday & Week-Off Detection (attendance.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee attendance timeline and summary' } },
      },
    },
    [`${env.API_PREFIX}/attendance/{id}/regularize`]: {
      patch: {
        tags: ['HRMS - Attendance'],
        summary: 'Regularize Attendance Log (attendance.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Attendance regularized' } },
      },
    },
    [`${env.API_PREFIX}/leaves/types`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'List Leave Types (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave types list' } },
      },
      post: {
        tags: ['HRMS - Leaves'],
        summary: 'Create Leave Type (leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Leave type created' } },
      },
    },
    [`${env.API_PREFIX}/leaves/types/{id}`]: {
      patch: {
        tags: ['HRMS - Leaves'],
        summary: 'Update Leave Type (leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave type updated' } },
      },
      delete: {
        tags: ['HRMS - Leaves'],
        summary: 'Delete Leave Type (leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave type deleted' } },
      },
    },
    [`${env.API_PREFIX}/leaves/balances/allocate`]: {
      post: {
        tags: ['HRMS - Leaves'],
        summary: 'Allocate Employee Leave Balance (leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Leave balance allocated' } },
      },
    },
    [`${env.API_PREFIX}/leaves/balances/me`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'Get Current Employee Leave Balance Summary (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Personal leave balance summary' } },
      },
    },
    [`${env.API_PREFIX}/leaves/balances/{employeeId}`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'Get Employee Leave Balance Summary (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee leave balance summary' } },
      },
    },
    [`${env.API_PREFIX}/leaves/calendar`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'Get Organization Leave Calendar View (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave calendar view' } },
      },
    },
    [`${env.API_PREFIX}/leaves/history/{employeeId}`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'Get Employee Leave History (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Employee leave history' } },
      },
    },
    [`${env.API_PREFIX}/leaves`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'List & Filter Leave Requests (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Paginated leave requests' } },
      },
      post: {
        tags: ['HRMS - Leaves'],
        summary: 'Submit Leave Request (leave.request)',
        security: [{ BearerAuth: [] }],
        responses: { '201': { description: 'Leave request created in PENDING status' } },
      },
    },
    [`${env.API_PREFIX}/leaves/{id}`]: {
      get: {
        tags: ['HRMS - Leaves'],
        summary: 'Get Leave Request by ID (leave.read)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave request details' } },
      },
    },
    [`${env.API_PREFIX}/leaves/{id}/approve`]: {
      patch: {
        tags: ['HRMS - Leaves'],
        summary: 'Approve Leave Request Atomically (leave.approve / leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave approved & balance deducted' } },
      },
    },
    [`${env.API_PREFIX}/leaves/{id}/reject`]: {
      patch: {
        tags: ['HRMS - Leaves'],
        summary: 'Reject Leave Request (leave.approve / leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave rejected & pending balance released' } },
      },
    },
    [`${env.API_PREFIX}/leaves/{id}/cancel`]: {
      patch: {
        tags: ['HRMS - Leaves'],
        summary: 'Cancel Leave Request & Restore Balance (leave.request / leave.manage)',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Leave cancelled & balance restored' } },
      },
    },
    ...salaryComponentsOpenApiPaths,
    ...salaryStructuresOpenApiPaths,
    ...employeeSalaryOpenApiPaths,
    ...payrollCyclesOpenApiPaths,
    ...payrollOpenApiPaths,
    ...payslipsOpenApiPaths,
    ...reimbursementsOpenApiPaths,
    ...loansOpenApiPaths,
    ...compensationOpenApiPaths,
    ...prefixPaths(goalsOpenApiPaths),
    ...prefixPaths(okrsOpenApiPaths),
    ...prefixPaths(kpisOpenApiPaths),
    ...prefixPaths(reviewsOpenApiPaths),
    ...prefixPaths(feedbackOpenApiPaths),
    ...prefixPaths(talentOpenApiPaths),
    ...prefixPaths(performanceOpenApiPaths),
    ...prefixPaths(clientsOpenApiPaths),
    ...prefixPaths(projectsOpenApiPaths),
    ...prefixPaths(tasksOpenApiPaths),
    ...prefixPaths(timesheetsOpenApiPaths),
    ...prefixPaths(resourcesOpenApiPaths),
    ...prefixPaths(utilizationOpenApiPaths),
    ...prefixPaths(projectFinanceOpenApiPaths),
    ...prefixPaths(workforcePlanningOpenApiPaths),
    ...prefixPaths(requisitionsOpenApi),
    ...prefixPaths(jobPostingsOpenApi),
    ...prefixPaths(candidatesOpenApi),
    ...prefixPaths(applicationsOpenApi),
    ...prefixPaths(assessmentsOpenApi),
    ...prefixPaths(interviewsOpenApi),
    ...prefixPaths(offersOpenApi),
    ...prefixPaths(referralsOpenApi),
    ...prefixPaths(talentPoolsOpenApi),
    ...prefixPaths(recruitersOpenApi),
    ...prefixPaths(internalMobilityOpenApi),
    ...prefixPaths(successionOpenApi),
    ...prefixPaths(onboardingOpenApi),
    ...prefixPaths(hiringAnalyticsOpenApi),
    ...prefixPaths(coursesOpenApi),
    ...prefixPaths(enrollmentsOpenApi),
    ...prefixPaths(learningPathsOpenApi),
    ...prefixPaths(certificationsOpenApi),
    ...prefixPaths(trainingEventsOpenApi),
    ...prefixPaths(skillsIntelligenceOpenApi),
    ...prefixPaths(leadershipDevelopmentOpenApi),
    ...prefixPaths(learningAnalyticsOpenApi),
    ...prefixPaths(documentsOpenApi),
    ...prefixPaths(workflowTemplatesOpenApi),
    ...prefixPaths(workflowInstancesOpenApi),
    ...prefixPaths(workflowApprovalsOpenApi),
    ...prefixPaths(workflowEscalationsOpenApi),
    ...prefixPaths(workflowSlaOpenApi),
    ...prefixPaths(workflowRulesOpenApi),
    ...prefixPaths(workflowAnalyticsOpenApi),
    ...prefixPaths(workflowDelegationsOpenApi),
    ...prefixPaths(announcementsOpenApi),
    ...prefixPaths(companyFeedOpenApi),
    ...prefixPaths(recognitionOpenApi),
    ...prefixPaths(rewardsOpenApi),
    ...prefixPaths(employeeSurveysOpenApi),
    ...prefixPaths(pulseSurveysOpenApi),
    ...prefixPaths(engagementOpenApi),
    ...prefixPaths(communitiesOpenApi),
    ...prefixPaths(employeeEventsOpenApi),
    ...prefixPaths(socialReactionsOpenApi),
    ...prefixPaths(employeeFeedbackOpenApi),
    ...prefixPaths(employeeSentimentOpenApi),
    ...prefixPaths(engagementAnalyticsOpenApi),
    ...prefixPaths(semanticSearchOpenApi),
    ...prefixPaths(hrCopilotOpenApi),
    ...prefixPaths(recruiterCopilotOpenApi),
    ...prefixPaths(promotionIntelligenceOpenApi),
    ...prefixPaths(attritionIntelligenceOpenApi),
    ...prefixPaths(executiveCopilotOpenApi),
  },
};


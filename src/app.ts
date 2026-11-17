import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { swaggerRoutes } from './core/swagger/swagger.routes';
import { auditMiddleware } from './middleware/audit.middleware';
import { globalErrorHandler, notFoundHandler } from './middleware/error.middleware';
import { globalRateLimiter } from './middleware/rate-limit.middleware';
import { requestTrackingMiddleware } from './middleware/request-tracking.middleware';
import { auditRoutes } from './modules/audit/audit.routes';
import { attendanceRoutes } from './modules/attendance/attendance.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { departmentsRoutes } from './modules/departments/departments.routes';
import { designationsRoutes } from './modules/designations/designations.routes';
import { employeesRoutes } from './modules/employees/employees.routes';
import { featuresRoutes } from './modules/features/features.routes';
import { healthRoutes } from './modules/health/health.routes';
import { holidaysRoutes } from './modules/holidays/holidays.routes';
import { leavesRoutes } from './modules/leaves/leaves.routes';
import { organizationsRoutes } from './modules/organizations/organizations.routes';
import { rolesRoutes } from './modules/roles/roles.routes';
import { settingsRoutes } from './modules/settings/settings.routes';
import { shiftsRoutes } from './modules/shifts/shifts.routes';
import { teamsRoutes } from './modules/teams/teams.routes';
import { usersRoutes } from './modules/users/users.routes';
import { salaryComponentsRoutes } from './modules/salary-components/salary-components.routes';
import { salaryStructuresRoutes } from './modules/salary-structures/salary-structures.routes';
import { employeeSalaryRoutes } from './modules/employee-salary/employee-salary.routes';
import { payrollCyclesRoutes } from './modules/payroll-cycles/payroll-cycles.routes';
import { payrollRoutes } from './modules/payroll/payroll.routes';
import { payslipsRoutes } from './modules/payslips/payslips.routes';
import { reimbursementsRoutes } from './modules/reimbursements/reimbursements.routes';
import { loansRoutes } from './modules/loans/loans.routes';
import { compensationRoutes } from './modules/compensation/compensation.routes';
import { goalsRoutes } from './modules/goals/goals.routes';
import { okrsRoutes } from './modules/okrs/okrs.routes';
import { kpisRoutes } from './modules/kpis/kpis.routes';
import { reviewsRoutes } from './modules/reviews/reviews.routes';
import { feedbackRoutes } from './modules/feedback/feedback.routes';
import { talentRoutes } from './modules/talent/talent.routes';
import { performanceRoutes } from './modules/performance/performance.routes';
import { clientsRoutes } from './modules/clients/clients.routes';
import { projectsRoutes } from './modules/projects/projects.routes';
import { tasksRoutes } from './modules/tasks/tasks.routes';
import { timesheetsRoutes } from './modules/timesheets/timesheets.routes';
import { resourcesRoutes } from './modules/resources/resources.routes';
import { utilizationRoutes } from './modules/utilization/utilization.routes';
import { projectFinanceRoutes } from './modules/project-finance/project-finance.routes';
import { workforcePlanningRoutes } from './modules/workforce-planning/workforce-planning.routes';
import { requisitionsRoutes } from './modules/requisitions/requisitions.routes';
import { jobPostingsRoutes } from './modules/job-postings/job-postings.routes';
import { candidatesRoutes } from './modules/candidates/candidates.routes';
import { applicationsRoutes } from './modules/applications/applications.routes';
import { assessmentsRoutes } from './modules/assessments/assessments.routes';
import { interviewsRoutes } from './modules/interviews/interviews.routes';
import { offersRoutes } from './modules/offers/offers.routes';
import { referralsRoutes } from './modules/referrals/referrals.routes';
import { talentPoolsRoutes } from './modules/talent-pools/talent-pools.routes';
import { recruitersRoutes } from './modules/recruiters/recruiters.routes';
import { internalMobilityRoutes } from './modules/internal-mobility/internal-mobility.routes';
import { successionRoutes } from './modules/succession/succession.routes';
import { onboardingRoutes } from './modules/onboarding/onboarding.routes';
import { hiringAnalyticsRoutes } from './modules/hiring-analytics/hiring-analytics.routes';
import { coursesRoutes } from './modules/courses/courses.routes';
import { enrollmentsRoutes } from './modules/enrollments/enrollments.routes';
import { learningPathsRoutes } from './modules/learning-paths/learning-paths.routes';
import { certificationsRoutes } from './modules/certifications/certifications.routes';
import { trainingEventsRoutes } from './modules/training-events/training-events.routes';
import { skillsIntelligenceRoutes } from './modules/skills-intelligence/skills-intelligence.routes';
import { leadershipDevelopmentRoutes } from './modules/leadership-development/leadership-development.routes';
import { learningAnalyticsRoutes } from './modules/learning-analytics/learning-analytics.routes';
import { documentsRouter } from './modules/documents/documents.routes';
import { workflowTemplatesRoutes } from './modules/workflow-templates/workflow-templates.routes';
import { workflowInstancesRoutes } from './modules/workflow-instances/workflow-instances.routes';
import { workflowApprovalsRoutes } from './modules/workflow-approvals/workflow-approvals.routes';
import { workflowEscalationsRoutes } from './modules/workflow-escalations/workflow-escalations.routes';
import { workflowSlaRoutes } from './modules/workflow-sla/workflow-sla.routes';
import { workflowRulesRoutes } from './modules/workflow-rules/workflow-rules.routes';
import { workflowAnalyticsRoutes } from './modules/workflow-analytics/workflow-analytics.routes';
import { workflowAuditRoutes } from './modules/workflow-audit/workflow-audit.routes';
import { workflowNotificationsRoutes } from './modules/workflow-notifications/workflow-notifications.routes';
import { workflowDelegationsRoutes } from './modules/workflow-delegations/workflow-delegations.routes';
import { workflowStepsRoutes } from './modules/workflow-steps/workflow-steps.routes';
import { workflowInstanceStepsRoutes } from './modules/workflow-instance-steps/workflow-instance-steps.routes';

// Sprint 11 Employee Experience Platform (EXP) Routes
import { announcementsRoutes } from './modules/announcements/announcements.routes';
import { companyFeedRoutes } from './modules/company-feed/company-feed.routes';
import { recognitionRoutes } from './modules/recognition/recognition.routes';
import { rewardsRoutes } from './modules/rewards/rewards.routes';
import { employeeSurveysRoutes } from './modules/employee-surveys/employee-surveys.routes';
import { pulseSurveysRoutes } from './modules/pulse-surveys/pulse-surveys.routes';
import { engagementRoutes } from './modules/engagement/engagement.routes';
import { communitiesRoutes } from './modules/communities/communities.routes';
import { employeeEventsRoutes } from './modules/employee-events/employee-events.routes';
import { socialReactionsRoutes } from './modules/social-reactions/social-reactions.routes';
import { employeeFeedbackRoutes } from './modules/employee-feedback/employee-feedback.routes';
import { employeeSentimentRoutes } from './modules/employee-sentiment/employee-sentiment.routes';
import { engagementAnalyticsRoutes } from './modules/engagement-analytics/engagement-analytics.routes';

// Sprint 12 AI Knowledge Layer, Vector Intelligence Platform & Semantic Search Routes
import {
  semanticSearchRouter,
  hrCopilotRouter,
  recruiterCopilotRouter,
  promotionIntelligenceRouter,
  attritionIntelligenceRouter,
  executiveCopilotRouter,
} from './modules/ai';


export const createApp = (): Application => {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
      credentials: true,
    })
  );

  // Body parsers
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Request tracking (generates request_id, sets X-Request-Id, logs completion telemetry)
  app.use(requestTrackingMiddleware);

  // Global rate limiting
  app.use(globalRateLimiter);

  // Automatic Audit Logging middleware for mutating actions
  app.use(auditMiddleware);

  // Swagger / OpenAPI Documentation (/api/docs and /api/docs.json)
  app.use('/api', swaggerRoutes);

  // Healthcheck endpoints (/health, /health/database, /health/application)
  app.use('/health', healthRoutes);
  app.use(`${env.API_PREFIX}/health`, healthRoutes);

  // Sprint 1 & Sprint 1.5 Core & Infrastructure Module Routes
  app.use(`${env.API_PREFIX}/auth`, authRoutes);
  app.use(`${env.API_PREFIX}/organizations`, organizationsRoutes);
  app.use(`${env.API_PREFIX}/users`, usersRoutes);
  app.use(`${env.API_PREFIX}/roles`, rolesRoutes);
  app.use(`${env.API_PREFIX}/audit-logs`, auditRoutes);
  app.use(`${env.API_PREFIX}/features`, featuresRoutes);
  app.use(`${env.API_PREFIX}/settings`, settingsRoutes);

  // Sprint 2 HRMS Core Foundation Module Routes
  app.use(`${env.API_PREFIX}/departments`, departmentsRoutes);
  app.use(`${env.API_PREFIX}/teams`, teamsRoutes);
  app.use(`${env.API_PREFIX}/designations`, designationsRoutes);
  app.use(`${env.API_PREFIX}/employees`, employeesRoutes);

  // Sprint 3 HRMS Time, Attendance, Leave, Shift & Holiday Module Routes
  app.use(`${env.API_PREFIX}/shifts`, shiftsRoutes);
  app.use(`${env.API_PREFIX}/holidays`, holidaysRoutes);
  app.use(`${env.API_PREFIX}/attendance`, attendanceRoutes);
  app.use(`${env.API_PREFIX}/leaves`, leavesRoutes);

  // Sprint 4 Payroll, Compensation, Benefits & Workforce Finance Module Routes
  app.use(`${env.API_PREFIX}/salary-components`, salaryComponentsRoutes);
  app.use(`${env.API_PREFIX}/salary-structures`, salaryStructuresRoutes);
  app.use(`${env.API_PREFIX}/employee-salary`, employeeSalaryRoutes);
  app.use(`${env.API_PREFIX}/payroll-cycles`, payrollCyclesRoutes);
  app.use(`${env.API_PREFIX}/payroll`, payrollRoutes);
  app.use(`${env.API_PREFIX}/payslips`, payslipsRoutes);
  app.use(`${env.API_PREFIX}/reimbursements`, reimbursementsRoutes);
  app.use(`${env.API_PREFIX}/loans`, loansRoutes);
  app.use(`${env.API_PREFIX}/compensation`, compensationRoutes);

  // Sprint 5 Performance Management, OKRs, KPIs, 360 Feedback & Talent Intelligence Module Routes
  app.use(`${env.API_PREFIX}/goals`, goalsRoutes);
  app.use(`${env.API_PREFIX}/okrs`, okrsRoutes);
  app.use(`${env.API_PREFIX}/kpis`, kpisRoutes);
  app.use(`${env.API_PREFIX}/reviews`, reviewsRoutes);
  app.use(`${env.API_PREFIX}/feedback`, feedbackRoutes);
  app.use(`${env.API_PREFIX}/talent`, talentRoutes);
  app.use(`${env.API_PREFIX}/performance`, performanceRoutes);

  // Sprint 6 Project Management, Tasks, Clients, Timesheets, Resources, Finance & Workforce Routes
  app.use(`${env.API_PREFIX}/clients`, clientsRoutes);
  app.use(`${env.API_PREFIX}/projects`, projectsRoutes);
  app.use(`${env.API_PREFIX}/tasks`, tasksRoutes);
  app.use(`${env.API_PREFIX}/timesheets`, timesheetsRoutes);
  app.use(`${env.API_PREFIX}/resources`, resourcesRoutes);
  app.use(`${env.API_PREFIX}/utilization`, utilizationRoutes);
  app.use(`${env.API_PREFIX}/project-finance`, projectFinanceRoutes);
  app.use(`${env.API_PREFIX}/workforce`, workforcePlanningRoutes);
  app.use(`${env.API_PREFIX}/workforce-planning`, workforcePlanningRoutes);

  // Sprint 7 Recruitment & Talent Acquisition Suite Module Routes
  app.use(`${env.API_PREFIX}/requisitions`, requisitionsRoutes);
  app.use(`${env.API_PREFIX}/job-postings`, jobPostingsRoutes);
  app.use(`${env.API_PREFIX}/candidates`, candidatesRoutes);
  app.use(`${env.API_PREFIX}/applications`, applicationsRoutes);
  app.use(`${env.API_PREFIX}/assessments`, assessmentsRoutes);
  app.use(`${env.API_PREFIX}/interviews`, interviewsRoutes);
  app.use(`${env.API_PREFIX}/offers`, offersRoutes);
  app.use(`${env.API_PREFIX}/referrals`, referralsRoutes);
  app.use(`${env.API_PREFIX}/talent-pools`, talentPoolsRoutes);
  app.use(`${env.API_PREFIX}/recruiters`, recruitersRoutes);
  app.use(`${env.API_PREFIX}/internal-mobility`, internalMobilityRoutes);
  app.use(`${env.API_PREFIX}/succession`, successionRoutes);
  app.use(`${env.API_PREFIX}/onboarding`, onboardingRoutes);
  app.use(`${env.API_PREFIX}/hiring-analytics`, hiringAnalyticsRoutes);

  // Sprint 8 Learning Management System (LMS), Skills, Certifications & Leadership Routes
  app.use(`${env.API_PREFIX}/courses`, coursesRoutes);
  app.use(`${env.API_PREFIX}/enrollments`, enrollmentsRoutes);
  app.use(`${env.API_PREFIX}/learning-paths`, learningPathsRoutes);
  app.use(`${env.API_PREFIX}/certifications`, certificationsRoutes);
  app.use(`${env.API_PREFIX}/training-events`, trainingEventsRoutes);
  app.use(`${env.API_PREFIX}/skills-intelligence`, skillsIntelligenceRoutes);
  app.use(`${env.API_PREFIX}/leadership-development`, leadershipDevelopmentRoutes);
  app.use(`${env.API_PREFIX}/learning-analytics`, learningAnalyticsRoutes);

  // Sprint 9 Enterprise Document Management System (DMS), Digital Signatures & Retention Routes
  app.use(`${env.API_PREFIX}/documents`, documentsRouter);

  // Sprint 10 Enterprise Workflow Engine, Approval Management Platform, Business Process Orchestration, SLA & Escalation Routes
  app.use(`${env.API_PREFIX}/workflow-templates`, workflowTemplatesRoutes);
  app.use(`${env.API_PREFIX}/workflow-instances`, workflowInstancesRoutes);
  app.use(`${env.API_PREFIX}/workflow-approvals`, workflowApprovalsRoutes);
  app.use(`${env.API_PREFIX}/workflow-escalations`, workflowEscalationsRoutes);
  app.use(`${env.API_PREFIX}/workflow-sla`, workflowSlaRoutes);
  app.use(`${env.API_PREFIX}/workflow-rules`, workflowRulesRoutes);
  app.use(`${env.API_PREFIX}/workflow-analytics`, workflowAnalyticsRoutes);
  app.use(`${env.API_PREFIX}/workflow-audit`, workflowAuditRoutes);
  app.use(`${env.API_PREFIX}/workflow-notifications`, workflowNotificationsRoutes);
  app.use(`${env.API_PREFIX}/workflow-delegations`, workflowDelegationsRoutes);
  app.use(`${env.API_PREFIX}/workflow-steps`, workflowStepsRoutes);
  app.use(`${env.API_PREFIX}/workflow-instance-steps`, workflowInstanceStepsRoutes);

  // Sprint 10 Aliases for /workflows/* route namespace
  app.use(`${env.API_PREFIX}/workflows/templates`, workflowTemplatesRoutes);
  app.use(`${env.API_PREFIX}/workflows/instances`, workflowInstancesRoutes);
  app.use(`${env.API_PREFIX}/workflows/approvals`, workflowApprovalsRoutes);
  app.use(`${env.API_PREFIX}/workflows/escalations`, workflowEscalationsRoutes);
  app.use(`${env.API_PREFIX}/workflows/sla`, workflowSlaRoutes);
  app.use(`${env.API_PREFIX}/workflows/rules`, workflowRulesRoutes);
  app.use(`${env.API_PREFIX}/workflows/analytics`, workflowAnalyticsRoutes);
  app.use(`${env.API_PREFIX}/workflows/audit`, workflowAuditRoutes);
  app.use(`${env.API_PREFIX}/workflows/notifications`, workflowNotificationsRoutes);
  app.use(`${env.API_PREFIX}/workflows/delegations`, workflowDelegationsRoutes);
  app.use(`${env.API_PREFIX}/workflows/steps`, workflowStepsRoutes);
  app.use(`${env.API_PREFIX}/workflows/instance-steps`, workflowInstanceStepsRoutes);

  // Sprint 11 Employee Experience Platform (EXP) & Social Collaboration Routes
  app.use(`${env.API_PREFIX}/announcements`, announcementsRoutes);
  app.use(`${env.API_PREFIX}/feed`, companyFeedRoutes);
  app.use(`${env.API_PREFIX}/recognition`, recognitionRoutes);
  app.use(`${env.API_PREFIX}/rewards`, rewardsRoutes);
  app.use(`${env.API_PREFIX}/surveys`, employeeSurveysRoutes);
  app.use(`${env.API_PREFIX}/pulse-surveys`, pulseSurveysRoutes);
  app.use(`${env.API_PREFIX}/engagement`, engagementRoutes);
  app.use(`${env.API_PREFIX}/communities`, communitiesRoutes);
  app.use(`${env.API_PREFIX}/events`, employeeEventsRoutes);
  app.use(`${env.API_PREFIX}/reactions`, socialReactionsRoutes);
  app.use(`${env.API_PREFIX}/employee-feedback`, employeeFeedbackRoutes);
  app.use(`${env.API_PREFIX}/sentiment`, employeeSentimentRoutes);
  app.use(`${env.API_PREFIX}/engagement-analytics`, engagementAnalyticsRoutes);

  // Sprint 12 AI Knowledge Layer, Vector Intelligence Platform & Semantic Search Routes
  app.use(`${env.API_PREFIX}/ai`, semanticSearchRouter);
  app.use(`${env.API_PREFIX}/ai/hr-copilot`, hrCopilotRouter);
  app.use(`${env.API_PREFIX}/ai/recruiter-copilot`, recruiterCopilotRouter);
  app.use(`${env.API_PREFIX}/ai/promotion-intelligence`, promotionIntelligenceRouter);
  app.use(`${env.API_PREFIX}/ai/attrition-intelligence`, attritionIntelligenceRouter);
  app.use(`${env.API_PREFIX}/ai/executive-copilot`, executiveCopilotRouter);

  // 404 & Global Error Handlers
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
};

export const app = createApp();


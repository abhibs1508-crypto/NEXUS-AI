# NEXUS AI — Sprint 0: Complete Module-to-API Contract Mapping

**Document Version:** `1.0.0`  
**Classification:** Enterprise Frontend API Contract Inventory  
**Target Backend:** NEXUS AI `v12.1.0`  
**Total Documented Endpoints:** 142 Active Endpoints across 12 Sprints  
**Status:** Certified Contract Specification  

---

## Architecture Conventions & Global Envelopes

Every frontend API consumer must implement standard unwrapping and error interception:
- **Base URL:** `/api/v1`
- **Request Headers:**
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `X-Request-Id: <UUID>` (generated per request for correlation telemetry)
  - `X-Organization-Id: <UUID>` (optional header, validated against authenticated user context)
- **Standard Success Envelope:** `{ success: true, message: string, data: T, meta: { timestamp, requestId, pagination? } }`
- **Standard Error Envelope:** `{ success: false, error: { code: string, message: string, details?: any[], requestId, timestamp } }`

---

## 1. Core Authentication & Tenant Management (Sprint 1 & 1.5)

### 1.1 Auth Module
- **Controller:** `authController` (`src/modules/auth/auth.controller.ts`)
- **Route Prefix:** `/api/v1/auth`
- **Feature Flag:** None (Core Infrastructure)
- **Dependencies:** `AuthService`, `JwtService`, `PasswordService`, `AsyncLocalStorage`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register new organization & owner user | Public | `organizationName`, `firstName`, `lastName`, `email`, `password` | `AuthResponseDto` (Tokens + User + Org) | `RegistrationForm` |
| `POST` | `/login` | Authenticate user & issue tokens | Public | `email`, `password` | `AuthResponseDto` (Tokens + User + Org) | `LoginForm` |
| `POST` | `/refresh-token` | Rotate refresh token & issue new pair | Public / Token Auth | `refreshToken` | `TokenPair` (new accessToken & refreshToken) | `useTokenRefresh` Interceptor |
| `POST` | `/logout` | Revoke user session & token family | Authenticated | `refreshToken` | `{ message: "Logged out successfully" }` | `HeaderUserMenu` |
| `POST` | `/forgot-password` | Send password reset token to email | Public | `email` | `{ message: "Reset email dispatched" }` | `ForgotPasswordModal` |
| `POST` | `/reset-password` | Reset password using one-time token | Public | `token`, `newPassword` | `{ message: "Password updated successfully" }` | `ResetPasswordForm` |
| `POST` | `/accept-invite` | Accept company invite & set password | Public | `inviteToken`, `password`, `firstName`, `lastName` | `AuthResponseDto` | `AcceptInvitePage` |
| `GET` | `/me` | Get current authenticated user profile | Authenticated | None | `AuthenticatedUserSummary` | `SessionProvider`, `UserProfile` |

### 1.2 Organizations & Tenants Module
- **Controller:** `organizationsController` (`src/modules/organizations/organizations.controller.ts`)
- **Route Prefix:** `/api/v1/organizations`
- **Feature Flag:** None (Core Platform)
- **Dependencies:** `OrganizationsService`, `enforceTenantIsolation`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | List all organizations (Platform Admin) | `organization.read` / `SUPER_ADMIN` | `page`, `limit`, `search` | `Organization[]`, pagination | `SuperAdminOrgTable` |
| `POST` | `/` | Provision new tenant organization | `organization.create` / `SUPER_ADMIN` | `name`, `slug`, `domain`, `industry`, `size` | Created `Organization` entity | `NewTenantModal` |
| `GET` | `/:id` | Fetch organization details & profile | `organization.read` | Param `:id` | `Organization` with settings & counts | `OrganizationSettingsView` |
| `PATCH` | `/:id` | Update organization settings/branding | `organization.update` | `name`, `logoUrl`, `settings` | Updated `Organization` | `BrandingCustomizer` |
| `DELETE` | `/:id` | Deactivate/soft-delete organization | `SUPER_ADMIN` | Param `:id` | `{ success: true }` | `DeleteTenantDialog` |

### 1.3 Users & RBAC Module
- **Controllers:** `usersController`, `rolesController`
- **Route Prefixes:** `/api/v1/users`, `/api/v1/roles`
- **Feature Flag:** None (Core Platform)
- **Dependencies:** `UsersService`, `RolesService`, `RbacMiddleware`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/users` | List tenant users with role filter | `user.read` | `page`, `limit`, `search`, `role` | `User[]` with roles, pagination | `UserManagementTable` |
| `POST` | `/users/invite` | Send email invitation to join tenant | `user.create` | `email`, `roleIds`, `firstName`, `lastName` | `UserInvitation` | `InviteUserModal` |
| `GET` | `/users/:id` | Get detailed user profile & activity | `user.read` | Param `:id` | `UserDetailDto` | `UserProfileCard` |
| `PATCH` | `/users/:id` | Update user roles or active status | `user.update` | `roleIds`, `status`, `firstName`, `lastName` | Updated `User` | `EditUserDrawer` |
| `DELETE` | `/users/:id` | Suspend or deactivate user access | `user.delete` | Param `:id` | `{ success: true }` | `DeactivateUserAlert` |
| `GET` | `/roles` | List all organization & system roles | `role.read` | None | `Role[]` with permission counts | `RolesGrid` |
| `POST` | `/roles` | Create custom enterprise role | `role.create` | `name`, `description`, `permissions` | Created `Role` | `CreateRoleModal` |
| `GET` | `/roles/permissions`| Catalog of all 127 system permissions | `role.read` | None | `PermissionDefinition[]` | `PermissionMatrix` |
| `PUT` | `/roles/:id/permissions` | Update permissions assigned to role | `permission.assign` | `permissionNames: string[]` | Updated `Role` | `RolePermissionEditor` |

### 1.4 Feature Flags & System Health
- **Controllers:** `featuresController`, `settingsController`, `auditController`, `healthController`
- **Route Prefixes:** `/api/v1/features`, `/api/v1/settings`, `/api/v1/audit-logs`, `/health`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/features` | List tenant feature flag states | Authenticated | None | `OrganizationFeature[]` | `FeatureGateProvider` |
| `PATCH` | `/features/:key` | Toggle tenant module licensing flag | `organization.update` / `SUPER_ADMIN` | `isEnabled: boolean` | Updated `OrganizationFeature` | `TenantFeatureToggles` |
| `GET` | `/settings` | Get organization operational settings | `organization.read` | None | `OrganizationSettings` | `SettingsForm` |
| `PATCH` | `/settings` | Update timezone, currency, locale | `organization.update` | `timezone`, `locale`, `branding` | Updated `OrganizationSettings` | `SettingsForm` |
| `GET` | `/audit-logs` | Query compliance audit event trail | `audit.read` | `page`, `limit`, `module`, `userId`, `dateRange` | `AuditLog[]`, pagination | `AuditLogViewer` |
| `GET` | `/health` | Check overall API & DB health | Public | None | `{ status: "ok", uptime, timestamp }` | `SystemStatusBanner` |

---

## 2. HRMS Core Foundation (Sprint 2)

- **Controllers:** `employeesController`, `departmentsController`, `teamsController`, `designationsController`
- **Route Prefixes:** `/api/v1/employees`, `/api/v1/departments`, `/api/v1/teams`, `/api/v1/designations`
- **Feature Flag Guard:** `HRMS`
- **Dependencies:** `EmployeesService`, `DepartmentsService`, `CloudinaryService`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/employees` | List employee directory with filters | `employee.read` | `page`, `limit`, `deptId`, `search`, `status` | `EmployeeListItem[]`, pagination | `EmployeeDirectoryTable` |
| `POST` | `/employees` | Onboard new employee record | `employee.create` | `firstName`, `lastName`, `email`, `deptId`, `designationId`, `joiningDate` | Created `Employee` (`EMP-XXXXXX`) | `EmployeeOnboardingWizard` |
| `GET` | `/employees/:id` | Full employee profile & tabs | `employee.read` | Param `:id` | `EmployeeProfileDto` (Skills, Docs, Assets) | `EmployeeProfileView` |
| `PATCH` | `/employees/:id` | Update personal/work information | `employee.update` | Partial employee payload | Updated `Employee` | `EditEmployeeForm` |
| `GET` | `/employees/:id/reporting-tree` | Hierarchical org chart reporting chain | `employee.read` | Param `:id` | Recursive `OrgNodeTree` | `InteractiveOrgChart` |
| `POST` | `/employees/:id/skills` | Add/update employee skill matrix | `employee.update` | `skillName`, `proficiencyLevel` | `EmployeeSkill[]` | `SkillMatrixBadgeList` |
| `POST` | `/employees/:id/documents`| Secure document upload | `employee.update` | Multipart form data / Cloudinary URL | `EmployeeDocument` | `DocumentVaultWidget` |
| `GET` | `/departments` | Department listing with team count | `department.read` | `search`, `includeHierarchy` | `DepartmentTree[]` | `DepartmentListView` |
| `POST` | `/departments` | Create new organization department | `department.create` | `name`, `code`, `parentDepartmentId` | Created `Department` | `CreateDepartmentModal` |
| `GET` | `/teams` | Team listing with team lead data | `team.read` | `departmentId` | `Team[]` | `TeamsDirectory` |
| `GET` | `/designations` | Job titles and grade pay levels | `designation.read` | None | `Designation[]` | `DesignationSelectDropdown` |

---

## 3. Time, Attendance, Leaves & Shifts (Sprint 3)

- **Controllers:** `attendanceController`, `leavesController`, `shiftsController`, `holidaysController`
- **Route Prefixes:** `/api/v1/attendance`, `/api/v1/leaves`, `/api/v1/shifts`, `/api/v1/holidays`
- **Feature Flag Guard:** `HRMS`
- **Dependencies:** `AttendanceService`, `LeavesService`, `ShiftsService`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/attendance/check-in` | Clock-in with timestamp & geo/ip | `attendance.checkin` | `ipAddress`, `location?: { lat, lng }` | `AttendanceLog` (Status: `PRESENT`/`LATE`) | `QuickClockInOutWidget` |
| `POST` | `/attendance/check-out` | Clock-out and compute total work hrs | `attendance.checkin` | `notes?` | `AttendanceLog` (Total hours & OT) | `QuickClockInOutWidget` |
| `GET` | `/attendance/timeline/:empId` | Monthly attendance history ledger | `attendance.read` | `month`, `year` | `AttendanceDayRecord[]` | `AttendanceCalendarHeatmap`|
| `PATCH` | `/attendance/:id/regularize` | Manager/HR regularize attendance | `attendance.manage` | `checkInTime`, `checkOutTime`, `reason` | Updated `AttendanceLog` | `RegularizationDialog` |
| `GET` | `/leaves/balances/:empId` | View annual leave quotas & balance | `leave.read` | Param `:empId` | `LeaveBalanceSummary[]` | `LeaveBalanceProgressCards`|
| `POST` | `/leaves/requests` | Submit leave request for approval | `leave.request` | `leaveTypeId`, `startDate`, `endDate`, `reason` | `LeaveRequest` (Status: `PENDING`) | `ApplyLeaveModal` |
| `PATCH` | `/leaves/requests/:id/approve` | Approve leave application | `leave.approve` | `managerComments?` | Updated `LeaveRequest` (`APPROVED`) | `ManagerApprovalInbox` |
| `PATCH` | `/leaves/requests/:id/reject` | Reject leave application | `leave.approve` | `rejectionReason` (mandatory) | Updated `LeaveRequest` (`REJECTED`) | `ManagerApprovalInbox` |
| `GET` | `/leaves/calendar` | Team & department leave calendar | `leave.read` | `departmentId`, `month`, `year` | `CalendarEvent[]` | `SharedTeamLeaveCalendar` |
| `GET` | `/shifts` | Shift schedules and working hours | `shift.manage` | None | `Shift[]` | `ShiftConfigTable` |
| `GET` | `/shifts/utilization-report` | Shift attendance coverage report | `shift.manage` | `dateRange` | `ShiftUtilizationDto` | `ShiftAnalyticsChart` |
| `GET` | `/holidays/calendar` | 12-month organization holiday list | `holiday.read` | `year` | `Holiday[]` | `HolidayCalendarWidget` |

---

## 4. Payroll, Compensation & Benefits (Sprint 4)

- **Controllers:** `payrollController`, `payslipsController`, `salaryStructuresController`, `compensationController`, `reimbursementsController`, `loansController`
- **Route Prefixes:** `/api/v1/payroll`, `/api/v1/payslips`, `/api/v1/salary-structures`, `/api/v1/compensation`, `/api/v1/reimbursements`, `/api/v1/loans`
- **Feature Flag Guard:** Dual: `HRMS` & `PAYROLL`
- **Dependencies:** `PayrollEngine`, `CompensationService`, `PrismaTransaction`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/payroll/preview` | Dry-run payroll run calculation | `payroll.process` | `payrollCycleId`, `departmentId?` | `PayrollPreviewSummary` (Gross, Net, Tax) | `PayrollDryRunTable` |
| `POST` | `/payroll/process` | Batch execute payroll run in DB | `payroll.process` | `payrollCycleId`, `paymentDate` | `PayrollRunBatchResult` | `PayrollExecutionWizard` |
| `POST` | `/payroll/lock` | Immutably lock payroll period | `payroll.lock` | `payrollRunId` | `{ status: "LOCKED", lockedAt }` | `LockPayrollConfirmDialog`|
| `GET` | `/payslips/me` | Employee personal payslip archive | Authenticated | `year?` | `PayslipSummary[]` | `EmployeePayslipVault` |
| `GET` | `/payslips/:id/download` | Fetch PDF payslip data with words | `payroll.read` | Param `:id` | `PayslipFullDetailDto` (Net in words) | `PayslipViewDrawer` |
| `GET` | `/salary-structures` | Grade salary calculation formulas | `salary.read` | None | `SalaryStructure[]` | `SalaryStructureEditor` |
| `GET` | `/compensation/dashboard` | Workforce payroll cost analytics | `compensation.read`| None | `CompDashboardMetrics` (Spend, CTC avg)| `CompensationDashboard` |
| `GET` | `/compensation/benchmark` | Department & title market benchmark | `compensation.read`| `departmentId`, `designationId` | `BenchmarkComparisonDto` | `CompBenchmarkBarChart` |
| `GET` | `/compensation/increment-simulator`| What-if salary increment modeling | `compensation.manage`| `budgetPercentage`, `deptDeltas` | `SimulatorResultDto` | `SalaryIncrementSimulator` |
| `POST` | `/reimbursements` | Submit expense claim with receipt | `reimbursement.request`| `title`, `amount`, `receiptUrl`, `category` | `ReimbursementClaim` | `SubmitExpenseModal` |
| `PATCH` | `/reimbursements/:id/approve` | Approve reimbursement for payroll | `reimbursement.approve`| `approvedAmount?` | Updated `Reimbursement` | `ExpenseApprovalQueue` |
| `GET` | `/loans` | Employee active loans & EMI schedules | `loan.manage` | `employeeId?` | `EmployeeLoan[]` | `LoanManagementTable` |

---

## 5. Performance, OKRs, KPIs & Talent Intelligence (Sprint 5)

- **Controllers:** `goalsController`, `okrsController`, `kpisController`, `reviewsController`, `feedbackController`, `talentController`, `performanceController`
- **Route Prefixes:** `/api/v1/goals`, `/api/v1/okrs`, `/api/v1/kpis`, `/api/v1/reviews`, `/api/v1/feedback`, `/api/v1/talent`, `/api/v1/performance`
- **Feature Flag Guard:** Dual: `HRMS` & `PERFORMANCE`
- **Dependencies:** `PerformanceEngine`, `TalentMatrixService`, `ReviewsService`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/goals` | List individual, team & org goals | `goal.read` | `employeeId?`, `cycleId?`, `status` | `Goal[]` with milestone progress | `GoalTrackingBoard` |
| `POST` | `/goals/:id/updates` | Submit goal milestone progress | `goal.manage` | `progressPercent`, `notes` | Updated `Goal` (`ON_TRACK`/`AT_RISK`)| `UpdateGoalProgressModal` |
| `GET` | `/okrs` | Quarterly objectives & key results | `okr.read` | `quarter`, `year`, `departmentId?` | `ObjectiveHierarchy[]` | `OkrTreeListView` |
| `GET` | `/kpis` | KPI scorecards with achievement % | `kpi.read` | `employeeId` | `EmployeeKpiScorecard` | `KpiScorecardWidget` |
| `GET` | `/reviews/cycles` | Active & historical appraisal cycles | `review.read` | None | `ReviewCycle[]` | `AppraisalCycleSelector` |
| `POST` | `/reviews/:id/self-assessment`| Submit employee self-appraisal | Authenticated | `ratings`, `accomplishments`, `goals` | `SelfAssessment` | `SelfReviewForm` |
| `POST` | `/reviews/:id/manager-review` | Submit manager evaluation (1.0-5.0) | `review.manage` | `ratings`, `managerNotes`, `score` | `ManagerReview` | `ManagerAppraisalSheet` |
| `POST` | `/feedback/requests` | Request 360 peer review | `feedback.read` | `revieweeId`, `reviewerIds: string[]` | `FeedbackRequestBatch` | `Request360FeedbackModal` |
| `GET` | `/talent/9-box-matrix` | 9-Box grid (Performance vs Potential)| `talent.read` | `departmentId?` | `NineBoxGridDto` (Employees in 9 cells) | `Interactive9BoxGrid` |
| `GET` | `/performance/composite-score/:id` | 0-100 composite talent score | `talent.read` | Param `:id` | `CompositeScoreDto` (Goal, KPI, Mgr, Peer)| `TalentRadarChart` |
| `POST` | `/performance/promotions` | Submit promotion recommendation | `promotion.manage` | `employeeId`, `targetDesignationId`, `hike`| `PromotionRecommendation` | `PromotionPipelineView` |

---

## 6. Workforce Management, Projects & Timesheets (Sprint 6)

- **Controllers:** `clientsController`, `projectsController`, `tasksController`, `timesheetsController`, `resourcesController`, `utilizationController`, `projectFinanceController`, `workforcePlanningController`
- **Route Prefixes:** `/api/v1/clients`, `/api/v1/projects`, `/api/v1/tasks`, `/api/v1/timesheets`, `/api/v1/resources`, `/api/v1/utilization`, `/api/v1/project-finance`, `/api/v1/workforce-planning`
- **Feature Flag Guard:** Dual: `HRMS` & `WORKFORCE`
- **Dependencies:** `TimesheetAntiFraudEngine`, `CapacityPlanningEngine`, `ProjectHealthEngine`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/projects` | Project directory with health status | `project.read` | `clientId?`, `status`, `health` | `Project[]` (Health: `GREEN`/`RED`) | `ProjectPortfolioGrid` |
| `GET` | `/projects/:id` | Project dashboard, milestones & team | `project.read` | Param `:id` | `ProjectDetailDto` | `ProjectDashboard` |
| `GET` | `/tasks` | Project task board with kanban column | `task.read` | `projectId`, `assigneeId?` | `Task[]` (Grouped by status) | `TaskKanbanBoard` |
| `PATCH` | `/tasks/:id/status` | Drag-and-drop task status update | `task.manage` | `status: TaskStatus` | Updated `Task` | `TaskKanbanCard` |
| `POST` | `/timesheets/submit` | Submit weekly timesheet for review | `timesheet.manage` | `weekStartDate`, `entries: []` | `Timesheet` (Status: `SUBMITTED`) | `WeeklyTimesheetGrid` |
| `PATCH` | `/timesheets/:id/approve` | Approve weekly timesheet entries | `timesheet.manage` | None | Updated `Timesheet` (`APPROVED`) | `TimesheetApprovalInbox` |
| `GET` | `/resources/capacity` | Capacity & bench planning summary | `resource.read` | `departmentId?` | `CapacitySummaryDto` (Bench %, Avail) | `BenchCapacityDashboard` |
| `POST` | `/resources/skill-match` | Multi-criteria weighted staffing match| `resource.manage` | `requiredSkills: []`, `minExp` | `MatchedResourceCandidate[]` | `SkillMatchingTool` |
| `GET` | `/utilization` | Organization & dept utilization rate | `workforce.read` | `startDate`, `endDate` | `UtilizationReportDto` (Billable %) | `UtilizationHeatmap` |
| `GET` | `/project-finance/:projectId`| Budget vs actual burn rate & margin | `project.finance.read`| Param `:projectId` | `ProjectFinancialHealthDto` | `ProjectBurnRateChart` |
| `GET` | `/workforce-planning/forecast`| 30/60/90/180-day FTE demand forecast | `workforce.read` | `horizonDays: 30 \| 60 \| 90 \| 180` | `WorkforceForecastDto` | `HeadcountForecastChart` |

---

## 7. Recruitment & Talent Acquisition Suite (Sprint 7)

- **Controllers:** `requisitionsController`, `jobPostingsController`, `candidatesController`, `applicationsController`, `assessmentsController`, `interviewsController`, `offersController`, `referralsController`, `talentPoolsController`, `recruitersController`
- **Route Prefixes:** `/api/v1/requisitions`, `/api/v1/job-postings`, `/api/v1/candidates`, `/api/v1/applications`, `/api/v1/assessments`, `/api/v1/interviews`, `/api/v1/offers`, `/api/v1/referrals`, `/api/v1/talent-pools`, `/api/v1/recruiters`
- **Feature Flag Guard:** Dual: `HRMS` & `RECRUITMENT`
- **Dependencies:** `AtsPipelineEngine`, `InterviewConsensusEngine`, `CompensationBandGuard`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/requisitions` | Headcount requisitions and budgets | `requisition.read` | `deptId`, `status` | `JobRequisition[]` (`REQ-XXXXX`) | `RequisitionListTable` |
| `GET` | `/job-postings` | Active multi-channel job postings | `job_posting.read` | `channel`, `status` | `JobPosting[]` | `JobPostingsManager` |
| `GET` | `/applications/board` | Visual ATS pipeline Kanban board | `application.read` | `jobPostingId` | `AtsPipelineBoardDto` (By stage) | `AtsKanbanPipeline` |
| `PATCH` | `/applications/:id/stage` | Advance candidate to next stage | `application.manage`| `stage: ApplicationStage` | Updated `Application` | `CandidateKanbanCard` |
| `GET` | `/candidates/:id/timeline` | Candidate chronological activity ledger| `candidate.read` | Param `:id` | `CandidateActivityTimeline[]` | `CandidateActivityHistory`|
| `POST` | `/assessments/templates` | Create technical / MCQ assessment | `assessment.manage` | `title`, `type`, `questions: []` | Created `AssessmentTemplate` | `AssessmentBuilder` |
| `POST` | `/interviews/schedule` | Schedule panel interview round | `interview.manage` | `applicationId`, `scheduledAt`, `panelIds`| `InterviewSchedule` | `InterviewSchedulerModal` |
| `POST` | `/interviews/:id/scorecard` | Submit interview evaluation rubric | `interview.evaluate`| `ratings: {}`, `recommendation` | `InterviewScorecard` | `InterviewScorecardForm` |
| `POST` | `/offers` | Draft job offer with salary guard | `offer.manage` | `candidateId`, `ctc`, `joiningDate` | `JobOffer` (Status: `DRAFT`) | `CreateOfferLetterModal` |
| `PATCH` | `/offers/:id/approve` | Multi-tier approval routing for offer | `offer.approve` | `comments?` | Updated `JobOffer` | `OfferApprovalQueue` |
| `POST` | `/onboarding/convert` | Transact hired candidate to Employee | `onboarding.manage` | `applicationId`, `employeeDetails` | `{ employeeId, userId }` | `ConvertCandidateModal` |
| `GET` | `/recruiters/leaderboard` | Recruiter velocity & hire metrics | `recruiter.read` | `timeframe` | `RecruiterLeaderboardDto[]` | `RecruiterLeaderboard` |

---

## 8. LMS, Skills, Certifications & Leadership (Sprint 8)

- **Controllers:** `coursesController`, `enrollmentsController`, `learningPathsController`, `certificationsController`, `trainingEventsController`, `skillsIntelligenceController`, `leadershipDevelopmentController`, `learningAnalyticsController`
- **Route Prefixes:** `/api/v1/courses`, `/api/v1/enrollments`, `/api/v1/learning-paths`, `/api/v1/certifications`, `/api/v1/training-events`, `/api/v1/skills-intelligence`, `/api/v1/leadership-development`, `/api/v1/learning-analytics`
- **Feature Flag Guard:** Dual: `HRMS` & `LEARNING`
- **Dependencies:** `LmsEngine`, `CertificateGenerator`, `SkillGapEngine`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/courses` | Course catalog with module curriculum | `course.read` | `categoryId?`, `level?`, `search` | `Course[]` with lessons | `CourseCatalogGrid` |
| `GET` | `/courses/:id` | Course player, modules, and lessons | `course.read` | Param `:id` | `CourseDetailDto` (Video, Text, Quiz) | `LmsCoursePlayer` |
| `POST` | `/enrollments` | Enroll employee in training course | `learning.manage` | `courseId`, `employeeId` | `CourseEnrollment` | `EnrollButton` |
| `PATCH` | `/enrollments/:id/progress` | Mark lesson complete & sync % | Authenticated | `contentId`, `completedSeconds` | Updated `CourseProgress` | `LessonCompletionTrigger` |
| `GET` | `/learning-paths` | Career tracks (e.g. Cloud Architect) | `learning.read` | None | `LearningPath[]` with milestones | `CareerLearningTracks` |
| `GET` | `/certifications/me` | Employee earned credentials & badges | Authenticated | None | `EmployeeCertification[]` (Hashes) | `MyCertificatesGallery` |
| `GET` | `/training-events` | ILT / VLT training workshop calendar | `training.read` | `month`, `year` | `TrainingEvent[]` | `InteractiveTrainingCalendar`|
| `GET` | `/skills-intelligence/gap-analysis`| Department & role skill deficit | `skills.intelligence.read`| `departmentId` | `SkillGapProfileDto` | `SkillGapRadarChart` |
| `GET` | `/leadership-development` | High-potential leadership programs | `leadership.manage`| None | `LeadershipProgram[]` | `LeadershipCohortView` |
| `GET` | `/learning-analytics` | Org learning hours & compliance rates | `analytics.read` | None | `LearningAnalyticsDashboardDto` | `LearningKpiDashboard` |

---

## 9. Enterprise DMS, Signatures & Retention (Sprint 9)

- **Controller:** `documentsController` (`src/modules/documents/documents.controller.ts`)
- **Route Prefix:** `/api/v1/documents`
- **Feature Flag Guard:** Dual: `HRMS` & `DOCUMENT_MANAGEMENT`
- **Dependencies:** `DocumentEngine`, `DigitalSignatureService`, `RetentionScheduler`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Document registry with folder tree | `document.read` | `folderId?`, `categoryId?`, `search`| `Document[]` (`DOC-YYYY-XXXXX`) | `DocumentExplorer` |
| `POST` | `/upload` | Upload document with metadata & tags | `document.write` | Multipart form data, `metadata` | Created `Document` & `DocumentVersion` | `FileUploadModal` |
| `GET` | `/:id/versions` | Immutable version history & rollbacks | `document.read` | Param `:id` | `DocumentVersion[]` (SHA-256 hashes)| `VersionHistoryTimeline` |
| `POST` | `/:id/sign` | Digitally sign document via SHA-256 | `document.sign` | `passphrase?`, `agreeToTerms: true` | `DocumentSignature` (Digital Cert) | `DigitalSigningModal` |
| `POST` | `/:id/approvals` | Route document through approval flow | `document.approve` | `approverIds: string[]` | `DocumentApprovalFlow` | `ApprovalRoutingForm` |
| `PATCH` | `/approvals/:id/review` | Approve or reject compliance record | `document.approve` | `action: 'APPROVED' \| 'REJECTED'` | Updated `DocumentApproval` | `DocumentReviewDialog` |
| `POST` | `/:id/legal-hold` | Apply legal hold to block purging | `document.manage` | `reason`, `caseNumber` | Updated `DocumentRetentionPolicy` | `LegalHoldToggle` |
| `GET` | `/expiry-tracker` | 90/60/30-day compliance expiry alerts| `document.audit` | None | `ExpiringDocumentSummary[]` | `ComplianceExpiryTable` |

---

## 10. Enterprise Workflow Orchestration & Approvals (Sprint 10)

- **Controllers:** `workflowTemplatesRoutes`, `workflowInstancesRoutes`, `workflowApprovalsRoutes`, `workflowEscalationsRoutes`, `workflowSlaRoutes`
- **Route Prefixes:** `/api/v1/workflows`, `/api/v1/workflow-*`
- **Feature Flag Guard:** Dual: `HRMS` & `WORKFLOW_ENGINE`
- **Dependencies:** `WorkflowEngine`, `WorkflowSlaService`, `EscalationScheduler`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/workflows/templates` | List customizable workflow blueprints | `workflow.read` | None | `WorkflowTemplate[]` with steps | `WorkflowBlueprintGallery` |
| `POST` | `/workflows/templates` | Author new multi-step approval flow | `workflow.template.manage`| `name`, `triggerType`, `steps: []` | Created `WorkflowTemplate` | `WorkflowVisualCanvas` |
| `GET` | `/workflows/instances` | Live executing workflow instances | `workflow.read` | `status`, `templateId` | `WorkflowInstance[]` | `LiveExecutionMonitor` |
| `POST` | `/workflows/instances/start`| Trigger new workflow execution | `workflow.manage` | `templateId`, `entityId`, `payload` | Started `WorkflowInstance` | `TriggerWorkflowModal` |
| `GET` | `/workflows/approvals/inbox`| Pending tasks assigned to user | `workflow.approve` | None | `PendingApprovalTask[]` | `UnifiedApprovalInbox` |
| `POST` | `/workflows/approvals/:id/decide` | Approve/Reject task in step chain | `workflow.approve` | `decision: 'APPROVE' \| 'REJECT'` | Updated `WorkflowInstanceStep` | `ApprovalActionDrawer` |
| `POST` | `/workflows/delegations` | Delegate approval authority during PTO| `workflow.delegate` | `delegateToUserId`, `startDate`, `endDate`| `WorkflowDelegation` | `DelegateApprovalsModal` |
| `GET` | `/workflows/sla/breaches` | SLA compliance & escalation warnings | `workflow.analytics.read`| None | `SlaBreachEvent[]` | `SlaPerformanceMonitor` |

---

## 11. Employee Experience Platform (EXP) & Collaboration (Sprint 11)

- **Controllers:** `announcementsRoutes`, `companyFeedRoutes`, `recognitionRoutes`, `rewardsRoutes`, `employeeSurveysRoutes`, `pulseSurveysRoutes`, `engagementRoutes`
- **Route Prefixes:** `/api/v1/announcements`, `/api/v1/feed`, `/api/v1/recognition`, `/api/v1/rewards`, `/api/v1/surveys`, `/api/v1/pulse-surveys`, `/api/v1/communities`, `/api/v1/sentiment`
- **Feature Flag Guard:** Dual: `HRMS` & `EMPLOYEE_EXPERIENCE`
- **Dependencies:** `RecognitionLedger`, `SurveyAnalyticsEngine`, `SentimentEngine`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/announcements` | Organization broadcast announcements | `announcement.read`| `pinnedOnly?` | `Announcement[]` | `AnnouncementCarousel` |
| `POST` | `/announcements` | Publish company broadcast with banner | `announcement.manage`| `title`, `content`, `priority`, `bannerUrl`| Created `Announcement` | `PublishAnnouncementModal`|
| `GET` | `/feed` | Interactive company culture social feed | Authenticated | `page`, `limit` | `CompanyFeedPost[]` with reactions | `CompanySocialFeed` |
| `POST` | `/feed/posts` | Post milestone, update, or shoutout | Authenticated | `content`, `mediaUrls: []` | Created `CompanyFeedPost` | `SocialPostComposer` |
| `POST` | `/recognition/kudos` | Send peer recognition with points | `recognition.read` | `recipientId`, `badgeId`, `points`, `message`| `RecognitionAward` | `SendKudosDialog` |
| `GET` | `/rewards/catalog` | Company merchandise / reward catalog | Authenticated | None | `RewardItem[]` with point costs | `RewardsRedemptionStore` |
| `POST` | `/rewards/redeem` | Redeem points for voucher/merch | Authenticated | `rewardItemId` | `RewardRedemption` | `RedeemPointsModal` |
| `GET` | `/pulse-surveys/active` | Active employee sentiment questions | Authenticated | None | `ActivePulseSurveyDto` | `PulseSurveyMicroWidget` |
| `POST` | `/pulse-surveys/respond` | Submit anonymous pulse rating (1-5) | Authenticated | `surveyId`, `score`, `comments` | `{ recorded: true }` | `PulseSurveyMicroWidget` |
| `GET` | `/sentiment/analytics` | Organization mood & eNPS breakdown | `sentiment.read` | `timeframe` | `SentimentTrendDto` (eNPS, trends) | `SentimentScorecard` |

---

## 12. AI Workforce Intelligence Platform & Copilots (Sprint 12)

- **Controllers:** `semanticSearchController`, `hrCopilotController`, `recruiterCopilotController`, `promotionIntelligenceController`, `attritionIntelligenceController`, `executiveCopilotController`
- **Route Prefixes:** `/api/v1/ai`, `/api/v1/ai/hr-copilot`, `/api/v1/ai/recruiter-copilot`, `/api/v1/ai/promotion-intelligence`, `/api/v1/ai/attrition-intelligence`, `/api/v1/ai/executive-copilot`
- **Feature Flag Guard:** Dual: `HRMS` & `AI_WORKFORCE_INTELLIGENCE`
- **Dependencies:** `OllamaService` (`Qwen2.5:7B`), `QdrantService`, `EmbeddingService` (`nomic-embed-text`), `RagPipeline`

| HTTP Method | Endpoint | Action Description | RBAC Permission | Request Body / Params | Expected Response Data | Frontend UI Component |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/ai/search` | Cross-system semantic vector search | `ai.search` | `query: string`, `limit?: 5` | `SemanticSearchResult[]` (Citations) | `GlobalCommandPalette` |
| `POST` | `/ai/ingest` | Ingest doc into Qdrant vector space | `ai.ingest` | `documentId`, `title`, `text` | `{ chunksIngested: number, vectorIds }` | `DocumentVaultWidget` |
| `POST` | `/ai/hr-copilot/ask` | Ask conversational HR policy question | `ai.copilot.chat` | `question`, `conversationId?` | `CopilotAnswerDto` (Answer + Citations) | `HrCopilotChatDrawer` |
| `GET` | `/ai/hr-copilot/history` | Fetch conversation message history | `ai.copilot.history` | `conversationId` | `AiMessage[]` | `HrCopilotChatDrawer` |
| `POST` | `/ai/hr-copilot/feedback` | Submit thumbs-up/down rating on AI | `ai.copilot.feedback` | `messageId`, `rating: 1-5`, `comments` | `{ feedbackRecorded: true }` | `AiMessageFeedbackButtons` |
| `POST` | `/ai/recruiter-copilot/match` | Semantic match resume vs job req | `ai.recruiter.match` | `candidateId`, `jobPostingId` | `MatchScoreDto` (Skills, Exp, Gaps) | `CandidateMatchCard` |
| `POST` | `/ai/recruiter-copilot/compare` | Multi-candidate head-to-head compare | `ai.recruiter.compare` | `candidateIds: string[]`, `jobId` | `CandidateComparisonMatrixDto` | `HeadToHeadComparisonView`|
| `POST` | `/ai/recruiter-copilot/questions` | Generate targeted interview questions | `ai.recruiter.chat` | `candidateId`, `jobId`, `focusArea` | `GeneratedQuestionSet[]` | `InterviewQuestionGenModal`|
| `POST` | `/ai/promotion-intelligence/assess` | AI promotion readiness evaluation | `ai.promotion.assess`| `employeeId` | `PromotionReadinessReport` | `PromotionReadinessDrawer` |
| `POST` | `/ai/attrition-intelligence/predict`| Flight risk probability & factors | `ai.attrition.assess`| `employeeId` | `FlightRiskDto` (Risk %, Top factors) | `FlightRiskIndicator` |
| `GET` | `/ai/attrition-intelligence/factors`| Organization-wide retention drivers | `ai.attrition.analytics`| None | `AttritionFactorAnalysisDto` | `RetentionRiskHeatmap` |
| `POST` | `/ai/executive-copilot/chat` | C-Suite strategic workforce inquiry | `ai.executive.strategy`| `prompt: string` | `ExecutiveStrategicInsightDto` | `ExecutiveCopilotChat` |
| `POST` | `/ai/executive-copilot/simulate` | Restructuring simulation modeling | `ai.executive.strategy`| `parameters: { headcountDelta, depts }` | `RestructureSimulationResultDto` | `RestructuringSimulator` |

---

## 13. Frontend API Client Implementation Blueprint

```typescript
// src/lib/api/client.ts
import axios, { AxiosError, InternalAxiosRequestTransformed } from 'axios';
import { useAuthStore } from '@/stores/auth.store';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request Interceptor: Attach Access Token & Request Correlation ID
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  const activeOrgId = useAuthStore.getState().user?.organization.id;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (activeOrgId) {
    config.headers['X-Organization-Id'] = activeOrgId;
  }
  config.headers['X-Request-Id'] = crypto.randomUUID();
  return config;
});

// Response Interceptor: Mutex Token Refresh Queue
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response.data, // Automatically unwrap uniform JSON envelope
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        const res = await axios.post('/api/v1/auth/refresh-token', { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data.data;

        useAuthStore.getState().setTokens(accessToken, newRefresh);
        processQueue(null, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        useAuthStore.getState().logout();
        window.location.href = '/login?session_expired=true';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data?.error || error);
  }
);
```

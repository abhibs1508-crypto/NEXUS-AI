# NEXUS AI — Changelog

## Version 9.0.0 (Sprint 9 — Enterprise Document Management System (DMS), Document Governance, Digital Signatures, Compliance, Retention Management, Document Intelligence)

### Date
2026-10-26

### Added
- **Dual Feature Flag Gate**: All Sprint 9 routes and services are strictly protected by `FeatureFlagKey.HRMS` and `FeatureFlagKey.DOCUMENT_MANAGEMENT`.
- **7 New RBAC Permissions (127 Total)**:
  - `document.read`, `document.write`, `document.manage`, `document.approve`, `document.sign`, `document.audit`, `document.analytics.read`.
- **18 Domain-Specific Error Codes**:
  - `DOCUMENT_ALREADY_EXISTS`, `DOCUMENT_CATEGORY_NOT_FOUND`, `DOCUMENT_VERSION_NOT_FOUND`, `INVALID_DOCUMENT_VERSION`, `CANNOT_ROLLBACK_SAME_VERSION`, `UNSUPPORTED_FILE_TYPE`, `DOCUMENT_LOCKED_FOR_APPROVAL`, `DOCUMENT_APPROVAL_NOT_FOUND`, `DOCUMENT_ALREADY_APPROVED`, `DOCUMENT_ALREADY_REJECTED`, `DOCUMENT_SIGNATURE_NOT_FOUND`, `DOCUMENT_ALREADY_SIGNED`, `INVALID_SIGNATURE_HASH`, `RETENTION_POLICY_NOT_FOUND`, `LEGAL_HOLD_ACTIVE`, `EXPIRY_RULE_NOT_FOUND`, `DOCUMENT_EXPIRED`, `DOCUMENT_FOLDER_NOT_FOUND`, `DOCUMENT_ACCESS_DENIED`.
- **21 New Prisma Database Models (140 Total Tables)**:
  - `Document`: Central document entity with auto-generated code (`DOC-YYYY-XXXXX`), status lifecycle, and classification.
  - `DocumentVersion`: Major/minor immutable version history with rollback support and cryptographic checksum tracking.
  - `DocumentCategory`: Document categorization taxonomy with code, slug, and UI icons.
  - `DocumentTag` & `DocumentTagMapping`: Flexible cross-functional tagging.
  - `DocumentMetadata`: Dynamic key-value metadata store per document.
  - `DocumentPermission`: Granular user-level and role-level read/write/manage/sign overrides.
  - `DocumentApproval`: Multi-tier sequential approval workflow state records.
  - `DocumentReviewHistory`: Immutable audit history of approval actions and reviewer remarks.
  - `DocumentSignature`: Digital signatures with SHA-256 certificate hashes, signer identity, IP, and audit trail JSON.
  - `DocumentRetentionPolicy`: Organization retention rules by document type with action on expiry (`ARCHIVE`, `PURGE`, `REVIEW`).
  - `DocumentRetentionEvent`: Audit log of retention transitions, legal holds, and destruction actions.
  - `DocumentExpiryRule`: Proactive document expiration alert rules (e.g., passports, visas, contracts).
  - `DocumentNotification`: Expiry and approval workflow alerts dispatch logs.
  - `DocumentShare`: External and internal secure time-bound sharing tokens with optional passwords.
  - `DocumentFolder`: Nested folder hierarchy with parent folder links.
  - `DocumentComment`: Collaborative document review notes and comments.
  - `DocumentAccessLog`: Security access logs capturing IP, user agent, actor ID, and access type (`VIEW`, `DOWNLOAD`, `EDIT`).
  - `DocumentAuditEvent`: Granular document modification audit trail.
  - `DocumentSearchIndex`: Full-text normalized search vectors and extracted keywords.
  - `DocumentAnalyticsSnapshot`: Daily organizational document volume, storage usage, and compliance snapshots.
- **7 Advanced AI & Business Engines (`src/modules/document-engines/`)**:
  - **Document Version Engine (`DocumentVersionEngine`)**: Handles semantic version progression (1.0 -> 1.1 minor, 2.0 major), change diff summarization, and immutable rollback validation.
  - **Document Approval Engine (`DocumentApprovalEngine`)**: Manages multi-step sequential approval workflows, step progression, and chain consensus evaluation (`PENDING`, `APPROVED`, `REJECTED`).
  - **Document Retention Engine (`DocumentRetentionEngine`)**: Computes retention dates by document category, enforces legal hold safeguards preventing document deletion or destruction, and calculates organizational retention compliance rates.
  - **Document Expiry Engine (`DocumentExpiryEngine`)**: Evaluates document validity, maps countdowns to alert tiers (90, 60, 30, 7, 0 days), and generates escalation messages with urgency classifications (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).
  - **Document Classification Engine (`DocumentClassificationEngine`)**: Automatic content scanning for PII and sensitive data (Aadhaar, PAN, SSN, Compensation, NDAs, Legal Contracts), recommending governance classifications (`PUBLIC`, `INTERNAL`, `CONFIDENTIAL`, `RESTRICTED`) and enforcing RBAC authorization.
  - **Digital Signature Engine (`DigitalSignatureEngine`)**: Cryptographically signs documents using SHA-256 hashing across document checksum, signer identity, timestamp, IP, and organization ID, generating immutable verification certificates and audit trails.
  - **Enterprise Search Engine (`EnterpriseSearchEngine`)**: Multi-attribute relevance scoring engine (document number +100, exact title +40, partial title +25, tags +20, category +15, description +10, metadata +10) with multi-criteria filtering and relevance ranking.
- **OpenAPI 3.0.3 Documentation**: Expanded to 256 fully documented REST endpoints across 12 document tags.
- **Test Coverage**: 77/77 passing Sprint 9 tests, 92.51% line coverage and 91.33% statement coverage across all document services, repositories, and business engines.

---

### Date
2026-10-24

### Added
- **Dual Feature Flag Gate**: All Sprint 8 routes and services are strictly protected by `FeatureFlagKey.HRMS` and `FeatureFlagKey.LEARNING`.
- **12 New RBAC Permissions (120 Total)** and New System Role `INSTRUCTOR` (9 Total):
  - `course.read`, `course.manage`, `certification.read`, `certification.manage`, `learning.read`, `learning.manage`, `analytics.read`, `leadership.manage`, `training.read`, `training.manage`, `skills.intelligence.read`, `skills.intelligence.manage`.
- **16 Domain-Specific Error Codes**:
  - `COURSE_NOT_FOUND`, `COURSE_ALREADY_EXISTS`, `COURSE_NOT_PUBLISHED`, `ENROLLMENT_NOT_FOUND`, `ALREADY_ENROLLED`, `LEARNING_PATH_NOT_FOUND`, `CERTIFICATION_NOT_FOUND`, `CERTIFICATION_ALREADY_EXISTS`, `EMPLOYEE_CERTIFICATION_NOT_FOUND`, `CERTIFICATION_EXPIRED`, `ASSESSMENT_NOT_FOUND`, `ASSESSMENT_ATTEMPTS_EXCEEDED`, `ASSESSMENT_FAILED`, `TRAINING_EVENT_NOT_FOUND`, `TRAINING_EVENT_FULL`, `ALREADY_REGISTERED_FOR_EVENT`, `SKILL_GAP_PROFILE_NOT_FOUND`, `LEADERSHIP_PROGRAM_NOT_FOUND`, `LEADERSHIP_PROFILE_NOT_FOUND`.
- **24 New Prisma Database Models (119 Total Tables)**:
  - `Course`: Course catalog with code, level, duration, mandatory compliance flag, compliance type, and status lifecycle.
  - `CourseCategory`: Course subject taxonomy with unique slug.
  - `CourseModule`: Modular curriculum containers with sequential ordering.
  - `CourseContent`: Multimedia learning units (VIDEO, DOCUMENT, QUIZ, ASSIGNMENT, SCORM, ARTICLE, EXTERNAL_LINK).
  - `CourseEnrollment`: Employee course lifecycle tracking (`ENROLLED`, `IN_PROGRESS`, `COMPLETED`, `EXPIRED`, `CANCELLED`) with progress percentage and grades.
  - `CourseProgress`: Granular content completion and time-spent logging per learner.
  - `LearningPath`: Curated career development tracks (e.g., Cloud Architect, Future Leader).
  - `LearningPathStep`: Sequential milestone courses in a learning path.
  - `LearningPathEnrollment`: Employee progression across multi-course learning tracks.
  - `Certification`: Enterprise credential catalog with validity months, passing scores, and renewal rules.
  - `EmployeeCertification`: Verifiable credentials with unique verification hash, issue/expiry dates, and credential URLs.
  - `CourseAssessment`: Course qualification examinations with passing scores and attempt quotas.
  - `CourseAssessmentQuestion`: Assessment question bank with points, types, and answer keys.
  - `CourseAssessmentAttempt`: Learner exam submissions, timestamps, and pass/fail states.
  - `CourseAssessmentResult`: Granular question-level evaluation records.
  - `TrainingEvent`: Synchronous ILT and VLT workshops with capacity limits and virtual URLs.
  - `TrainingAttendance`: Attendance verification, attended minutes, and feedback scores.
  - `SkillGapProfile`: Employee benchmark gap records with critical gap counts and readiness status.
  - `SkillGapItem`: Granular per-skill current vs target level delta calculations.
  - `LearningRecommendation`: AI engine generated prioritized course and path suggestions.
  - `LeadershipDevelopmentProgram`: Executive succession cohorts with target leadership levels.
  - `LeadershipProgramParticipant`: Enrolled candidates, graduation status, and capstone scores.
  - `LeadershipProfile`: High-potential talent profiles with 9-Box mapping and flight risk.
  - `SuccessionNomination`: Successor rankings with readiness timeframes (`READY_NOW`, `READY_1_YEAR`, `READY_2_YEARS`).
- **6 Advanced AI & Business Engines (`src/modules/learning-engines/`)**:
  - **Skill Gap Engine (`SkillGapEngine`)**: Evaluates employee skills against benchmark targets, generates numeric gap scores, and identifies critical deficits.
  - **Learning Recommendation Engine (`LearningRecommendationEngine`)**: Multi-factor relevance scoring synthesizing active skill gaps, mandatory compliance due dates, career role alignments, and popularity.
  - **Certification Engine (`CertificationEngine`)**: Automated certificate number generation (`NX-CERT-YYYY-XXXXX`), validity expiry calculation, and public verification validation.
  - **Promotion Readiness Engine (`PromotionReadinessEngine`)**: Weighted composite promotion readiness scoring (Course Completion 30%, Certifications 20%, Skill Gap 20%, Performance 20%, Tenure 10%).
  - **Leadership Readiness Engine (`LeadershipReadinessEngine`)**: Executive competency scorecard (Strategic Thinking, People Management, Conflict Resolution, Delivery Execution, Executive Communication) with flight risk adjustments.
  - **Training Compliance Engine (`TrainingComplianceEngine`)**: Organization-wide mandatory compliance tracking (POSH, Data Privacy, Security Awareness, Code of Conduct) with audit risk level classifications (`LOW_RISK`, `MEDIUM_RISK`, `HIGH_RISK`, `CRITICAL_RISK`).
- **OpenAPI 3.0.3 Documentation**: Expanded to 239 fully documented REST endpoints across 8 new tags (`Courses`, `Enrollments`, `Learning Paths`, `Certifications`, `Training Events`, `Skills Intelligence`, `Leadership Development`, `Learning Analytics`).
- **Test Coverage**: 90/90 passing Sprint 8 tests, 95.32% statement / 95.22% line coverage across all learning services and engines.

---

## Version 7.0.0 (Sprint 7 — Recruitment & Talent Acquisition Suite, Assessment Engine, ATS Pipeline, Interviews, Offer Approvals, Referrals, Talent Pools, Internal Mobility, Succession Pipeline, Onboarding & Hiring Analytics)

### Date
2026-10-23

### Added
- **Dual Feature Flag Gate**: All Sprint 7 routes and services are strictly protected by `FeatureFlagKey.HRMS` and `FeatureFlagKey.RECRUITMENT`.
- **21 New RBAC Permissions (108 Total)** and New System Role `RECRUITER`:
  - `requisition.read`, `requisition.manage`, `posting.read`, `posting.manage`, `candidate.read`, `candidate.manage`, `application.read`, `application.manage`, `assessment.read`, `assessment.manage`, `interview.read`, `interview.manage`, `interview.feedback`, `offer.read`, `offer.manage`, `offer.approve`, `referral.read`, `referral.submit`, `referral.manage`, `talentpool.read`, `talentpool.manage`, `recruiter.read`, `recruiter.manage`, `mobility.read`, `mobility.manage`, `succession.read`, `succession.manage`, `onboarding.read`, `onboarding.manage`, `analytics.recruitment`.
- **24 Domain-Specific Error Codes**:
  - `REQUISITION_NOT_FOUND`, `REQUISITION_ALREADY_APPROVED`, `REQUISITION_CLOSED`, `JOB_POSTING_NOT_FOUND`, `JOB_POSTING_ALREADY_PUBLISHED`, `CANDIDATE_NOT_FOUND`, `CANDIDATE_ALREADY_EXISTS`, `APPLICATION_NOT_FOUND`, `APPLICATION_ALREADY_EXISTS`, `INVALID_STAGE_TRANSITION`, `ASSESSMENT_TEMPLATE_NOT_FOUND`, `ASSESSMENT_NOT_FOUND`, `ASSESSMENT_ALREADY_COMPLETED`, `ASSESSMENT_EXPIRED`, `INTERVIEW_NOT_FOUND`, `INTERVIEW_ALREADY_COMPLETED`, `SCORECARD_ALREADY_SUBMITTED`, `OFFER_NOT_FOUND`, `OFFER_ALREADY_APPROVED`, `OFFER_OUTSIDE_SALARY_BAND`, `REFERRAL_NOT_FOUND`, `TALENT_POOL_NOT_FOUND`, `SUCCESSION_PLAN_NOT_FOUND`, `CANDIDATE_ALREADY_HIRED`.
- **32 Prisma Database Models (95 Total Tables)**:
  - `JobRequisition`: Requisition code (`REQ-XXXXX`), status workflow, target hire date, and budget bands.
  - `JobPosting`: Multi-channel job publication with SEO slug and application deadline.
  - `Candidate`: Applicant records with resume URL, contact details, and source attribution.
  - `CandidateActivity`: ATS timeline ledger capturing actor, action, timestamp, and metadata.
  - `CandidateMessage`: Communication center record (Email, SMS, WhatsApp-ready, Call Notes).
  - `CommunicationTemplate`: Pre-approved recruitment email and message templates.
  - `CommunicationLog`: Audit trail for candidate messaging delivery.
  - `JobApplication`: ATS pipeline applications with current stage and rating.
  - `ApplicationStage`: Stage progress history and timestamps.
  - `Assessment`, `AssessmentTemplate`, `AssessmentQuestion`, `AssessmentAttempt`, `AssessmentResult`: 5 test formats, automated scoring, duration limit, and question catalog.
  - `Interview`, `InterviewPanel`, `InterviewScorecard`: Multi-round interviews, interviewer assignments, structured competencies, and hire recommendations.
  - `JobOffer`, `OfferApproval`: Multi-tier approval chain, compensation guard validation, and acceptance tracking.
  - `CandidateReferral`: Employee referral submissions and referral bonus tracking.
  - `TalentPool`, `TalentPoolCandidate`: Candidate sourcing pools and talent tagging.
  - `Recruiter`, `RecruiterMetric`: Recruiter capacity, positions managed, hires completed, and leaderboard metrics.
  - `InternalJobPosting`, `InternalApplication`, `CareerMove`: Internal employee mobility and promotion history.
  - `SuccessionPlan`, `SuccessionCandidate`: Executive replacement pipelines and vacancy risk calculations.
  - `OnboardingWorkflow`, `OnboardingTask`: Atomic employee conversion with post-hire compliance tasks.
- **10 Advanced Business Engines (`src/modules/recruitment-engines/`)**:
  - **Assessment Scoring Engine**: Automated percentage computation, pass/fail grading, and candidate rank ordering.
  - **Interview Consensus Engine**: Quantitative score aggregation ($\ge 3.5$ for STRONG_HIRE, $\ge 2.5$ for HIRE) and recommendation synthesis.
  - **Compensation Guard Engine**: Requisition salary band boundary validation and exception flagging.
  - **Offer Approval Engine**: Multi-tier routing based on compensation variance and senior approval levels.
  - **Recruitment Forecast Engine**: Multi-horizon (30, 60, 90, 180 days) demand projection and skill gap hiring analysis.
  - **Succession Readiness Engine**: Weighted calculation of vacancy risk and bench depth readiness.
  - **Candidate Match Engine**: Multi-factor matching on skill overlap, experience, and educational fit.
  - **Time-To-Fill Engine**: Requisition open date to offer accepted date duration analytics.
  - **Offer Acceptance Prediction Engine**: Predictive likelihood calculation based on compensation ratio, interview velocity, and experience.
  - **Employee Conversion Engine**: Atomic transaction creating User, sequential `EMP-XXXXX` Employee, Salary, and Onboarding workflow.
- **OpenAPI 3.0.3 Documentation**: Expanded to 199 fully documented REST endpoints.
- **Test Coverage**: 19 passed test suites, 357 passing tests, $\approx 80\%$ statement coverage across the entire platform.

---

## Version 6.0.0 (Sprint 6 — Project Management, Task Management, Client Management, Timesheets, Resource Allocation, Utilization Management, Project Financial Intelligence, Workforce Forecasting)

### Date
2026-10-18

### Added
- **Dual Feature Flag Gate**: All Sprint 6 routes and services are strictly protected by `FeatureFlagKey.HRMS` and `FeatureFlagKey.WORKFORCE`.
- **14 New RBAC Permissions (78 Total)**: `client.read`, `client.manage`, `project.read`, `project.manage`, `task.read`, `task.manage`, `timesheet.read`, `timesheet.manage`, `resource.read`, `resource.manage`, `project.finance.read`, `project.finance.manage`, `workforce.read`, `workforce.manage`.
- **16 Domain Specific Error Codes**: Added `CLIENT_NOT_FOUND`, `CLIENT_ALREADY_EXISTS`, `PROJECT_NOT_FOUND`, `PROJECT_ALREADY_EXISTS`, `PROJECT_MEMBER_ALREADY_EXISTS`, `TASK_NOT_FOUND`, `PARENT_TASK_NOT_FOUND`, `TIMESHEET_NOT_FOUND`, `TIMESHEET_ALREADY_SUBMITTED`, `TIMESHEET_ALREADY_APPROVED`, `INVALID_TIMESHEET_STATUS`, `RESOURCE_ALLOCATION_NOT_FOUND`, `RESOURCE_OVERALLOCATED`, `PROJECT_BUDGET_NOT_FOUND`, `PROJECT_EXPENSE_NOT_FOUND`, `WORKFORCE_FORECAST_NOT_FOUND`.
- **16 Prisma Database Models (63 Total Tables)**:
  - `Client` & `ClientContact` (`clients`, `client_contacts`): Enterprise client portfolios, contacts, and delivery engagement metrics.
  - `Project`, `ProjectMember`, `ProjectMilestone` (`projects`, `project_members`, `project_milestones`): Multi-tier projects with budget, milestone delivery tracking, delivery dashboard, and health metrics.
  - `Task`, `TaskComment`, `TaskAttachment` (`tasks`, `task_comments`, `task_attachments`): Project tasks, parent-child hierarchies, full kanban status columns, rich comments, and document attachments.
  - `Timesheet`, `TimesheetEntry` (`timesheets`, `timesheet_entries`): Weekly timesheet submission, billable vs non-billable classification, project budget and task actual hours reconciliation, and anti-fraud audit state transitions.
  - `ResourceAllocation` (`resource_allocations`): Real-time allocation capping ($\le 100\%$), capacity classification (`AVAILABLE`, `PARTIALLY_AVAILABLE`, `UNAVAILABLE`), Bench Management Engine, and weighted Skill Matching Engine.
  - `ProjectBudget`, `ProjectExpense`, `ProjectRevenue` (`project_budgets`, `project_expenses`, `project_revenue`): Budget tracking, actual cost accumulation, milestone revenue recognition, burn rate forecasting, and project profitability/gross margin analytics.
  - `EmployeeSkill` (`employee_skills`): Workforce skill matrix with proficiency levels and experience.
  - `WorkforceForecast` (`workforce_forecasts`): 30, 60, 90, 180-day FTE resource demand forecasting, hiring gap identification, and organization skill gap deficit analysis.
- **8 Domain Business Engines**:
  - **Project Health Engine**: Evaluates Task Completion, Milestone Weight Completion, Budget Variance, and Schedule Variance into `GREEN`, `AMBER`, `RED`.
  - **Utilization Engine**: Calculates $(\text{Billable Hours} / \text{Capacity Hours}) \times 100$ across organization, departments, and staff.
  - **Capacity Planning Engine**: Evaluates current vs future allocations, project demand, and capacity status (`AVAILABLE`, `PARTIALLY_AVAILABLE`, `UNAVAILABLE`).
  - **Project Cost & Profitability Engine**: Calculates total expenses, labor cost from timesheets, milestone revenue, gross profit, and margin percentages.
  - **Burn Rate Engine**: Computes monthly burn rate, projected completion cost, and remaining budget runway.
  - **Skill Matching Engine**: Multi-criteria weighted algorithm matching skills, proficiency levels, years of experience, and capacity availability.
  - **Bench Management Engine**: Identifies unallocated resources, tracks bench days, daily salary cost, and total monthly bench overhead.
  - **Workforce Forecasting Engine**: Forecasts 30/60/90/180-day FTE demand, available capacity, and hiring gaps based on planned projects.
- **OpenAPI 3.0.3 Documentation**: Expanded specification to 147 fully documented REST endpoints.
- **Test Coverage**: 85.83% line coverage and 85.19% statement coverage across 4 test suites (83 tests passing, 0 failing).

---

## Version 5.0.0 (Sprint 5 — Performance Management, OKRs, KPI Tracking, Appraisals, 360 Feedback, Talent Management & Workforce Intelligence)

### Date
2026-10-14

### Added
- **Dual Feature Flag Gate**: All Sprint 5 routes and services are strictly protected by `FeatureFlagKey.HRMS` and `FeatureFlagKey.PERFORMANCE`. Disabled flags reject with HTTP `403` `"[MODULE] module is not enabled."`.
- **13 New RBAC Permissions (64 Total)**: `goal.read`, `goal.manage`, `okr.read`, `okr.manage`, `kpi.read`, `kpi.manage`, `review.read`, `review.manage`, `feedback.read`, `feedback.manage`, `talent.read`, `talent.manage`, `promotion.manage`.
- **16 Domain Specific Error Codes**: Added `GOAL_NOT_FOUND`, `GOAL_ALREADY_COMPLETED`, `INVALID_GOAL_STATUS_TRANSITION`, `OKR_NOT_FOUND`, `KEY_RESULT_NOT_FOUND`, `KPI_TEMPLATE_NOT_FOUND`, `KPI_TEMPLATE_ALREADY_EXISTS`, `EMPLOYEE_KPI_NOT_FOUND`, `REVIEW_CYCLE_NOT_FOUND`, `REVIEW_CYCLE_ALREADY_CLOSED`, `PERFORMANCE_REVIEW_NOT_FOUND`, `SELF_ASSESSMENT_ALREADY_SUBMITTED`, `MANAGER_REVIEW_ALREADY_SUBMITTED`, `FEEDBACK_REQUEST_NOT_FOUND`, `FEEDBACK_ALREADY_SUBMITTED`, `PROMOTION_RECOMMENDATION_NOT_FOUND`.
- **14 Prisma Database Models (47 Total Tables)**:
  - `Goal` & `GoalUpdate` (`goals`, `goal_updates`): Multi-tier goals with automated progress tracking and progress logs.
  - `Objective` & `KeyResult` (`objectives`, `key_results`): OKRs with quarterly cycles and parent rollup progress.
  - `KpiTemplate` & `EmployeeKpi` (`kpi_templates`, `employee_kpis`): Performance metrics library with weighted scorecard rollup.
  - `ReviewCycle`, `PerformanceReview`, `SelfAssessment`, `ManagerReview` (`review_cycles`, `performance_reviews`, `self_assessments`, `manager_reviews`): Full appraisal lifecycle, batch generation, self/manager review submissions.
  - `FeedbackRequest` & `FeedbackResponse` (`feedback_requests`, `feedback_responses`): 360 continuous feedback with optional anonymity.
  - `TalentProfile` (`talent_profiles`): 9-Box grid categorization, attrition risk index, and promotion readiness.
  - `PromotionRecommendation` (`promotion_recommendations`): Promotion pipeline with automated designation updates.
- **5 Domain Business Engines**:
  - **Goal & OKR Progress Rollup Engine**: Real-time mathematical aggregation of milestones and child key results.
  - **KPI Weighted Scorecard Engine**: Multi-metric weighted achievement calculation ($\sum(\text{prog} \times \text{weight}) / \sum(\text{weight})$).
  - **Composite 0–100 Performance Score Engine**: Goal 25%, KPI 25%, ManagerRating 25%, Attendance 10%, PeerRating 10%, SelfAssessment 5%.
  - **9-Box Grid Talent Matrix**: All 9 quadrants (`FUTURE_LEADER`, `HIGH_POTENTIAL`, `CORE_PERFORMER`, `TRUSTED_EXPERT`, `EMERGING_TALENT`, `INCONSISTENT_PERFORMER`, `LOW_POTENTIAL`, `LOW_PERFORMER`, `AT_RISK_TALENT`).
  - **Predictive Attrition Risk Engine**: Evaluation of flight risk based on performance, tenure, absence, and ratings.
- **OpenAPI 3.0.3 Documentation**: Expanded specification to 110 fully documented REST endpoints.
- **Test Coverage**: 85.49% line coverage, 87.42% function coverage across 11 test suites and 204 passing unit and Supertest integration tests.

---

## Version 4.0.0 (Sprint 4 — Payroll, Compensation, Benefits & Workforce Finance Platform)

### Date
2026-10-14

### Added
- **Dual Feature Flag Gate**: All payroll routes and services are strictly protected by `FeatureFlagKey.HRMS` and `FeatureFlagKey.PAYROLL`. Disabled flags reject with HTTP `403` `"Payroll module is not enabled for this organization."`
- **12 New RBAC Permissions (51 Total)**: `salary.manage`, `salary.read`, `payroll.manage`, `payroll.process`, `payroll.read`, `payroll.lock`, `payroll.export`, `reimbursement.request`, `reimbursement.approve`, `loan.manage`, `loan.read`, `compensation.read`, `compensation.manage`.
- **16 Domain Specific Error Codes**: Added `SALARY_COMPONENT_NOT_FOUND`, `SALARY_COMPONENT_ALREADY_EXISTS`, `SALARY_STRUCTURE_NOT_FOUND`, `SALARY_STRUCTURE_IN_USE`, `PAYROLL_CYCLE_NOT_FOUND`, `PAYROLL_CYCLE_ALREADY_EXISTS`, `PAYROLL_CYCLE_LOCKED`, `PAYROLL_CYCLE_NOT_COMPLETED`, `PAYROLL_ALREADY_PROCESSED`, `PAYSLIP_NOT_FOUND`, `REIMBURSEMENT_NOT_FOUND`, `REIMBURSEMENT_ALREADY_REVIEWED`, `LOAN_NOT_FOUND`, `LOAN_ALREADY_CLOSED`, `NEGATIVE_SALARY_NOT_ALLOWED`, `INVALID_SALARY_STRUCTURE`.
- **10 Prisma Database Models (33 Total Tables)**:
  - `SalaryComponent` (`salary_components`): Catalog for `EARNING`, `DEDUCTION`, `REIMBURSEMENT`, `BONUS`, `ALLOWANCE` with `PERCENTAGE` or `FIXED` calculation modes.
  - `SalaryStructure` & `SalaryStructureItem` (`salary_structures`, `salary_structure_items`): Composable salary rules and deduction constraints.
  - `EmployeeSalary` & `SalaryRevision` (`employee_salaries`, `salary_revisions`): Active CTC records with revision history tracking previous vs new CTC, percentage increment, and reason.
  - `PayrollCycle` (`payroll_cycles`): Execution periods with statuses `DRAFT`, `PROCESSING`, `COMPLETED`, `LOCKED`.
  - `PayrollRun` (`payroll_runs`): Individual employee calculation runs storing gross, allowances, bonuses, deductions, net salary, and attendance/leave breakdown JSON.
  - `Payslip` (`payslips`): Generated payslips with download and verification links.
  - `Reimbursement` (`reimbursements`): Expense requests with receipt URLs and manager review state.
  - `EmployeeLoan` (`employee_loans`): Principal amounts, interest percentage, monthly EMI deductions, and remaining balance tracking.
- **Enterprise Payroll Engine (`src/modules/payroll`)**:
  - Synthesizes attendance logs (`PRESENT`, `LATE`, `HALF_DAY`), approved leaves (`ON_LEAVE`, paid vs unpaid), company holidays, and shift week-offs to compute paid days vs loss of pay (LWP).
  - Evaluates salary structure formula items (Basic, HRA, Provident Fund, Professional Tax).
  - Automatically incorporates approved expense reimbursements.
  - Recovers monthly loan/advance deductions up to remaining principal.
  - Prevents negative net salaries and guards against double-runs.
  - Supports dry-run simulation preview (`POST /api/v1/payroll/preview`), transactional batch commit (`POST /api/v1/payroll/process`), and immutable locking (`POST /api/v1/payroll/lock`).
- **Payslips Portal & Download Service (`src/modules/payslips`)**:
  - Employee personal payslip dashboard (`GET /api/v1/payslips/me`) with tenant and user authorization boundary enforcement.
  - Numeric net salary to English words generator (e.g. `$8,900` -> `"Eight Thousand Nine Hundred"`).
- **Expense Reimbursement Management (`src/modules/reimbursements`)**:
  - Employee request workflow (`POST /api/v1/reimbursements`).
  - HR/Manager approvals and rejections (`PATCH /api/v1/reimbursements/:id/approve` and `:id/reject`).
- **Employee Loans & Advances Management (`src/modules/loans`)**:
  - Loan lifecycle management (`ACTIVE`, `PAUSED`, `COMPLETED`).
  - Automatic balance decrement during payroll processing.
- **Compensation Analytics & Increment Simulator (`src/modules/compensation`)**:
  - Executive financial dashboard (`GET /api/v1/compensation/dashboard`) with salary distribution, departmental cost breakdown, and monthly trends.
  - Organization compensation benchmarking (`GET /api/v1/compensation/benchmark`) by job title and department.
  - What-if increment simulator (`GET /api/v1/compensation/increment-simulator`) calculating cost delta on annual and monthly workforce budgets.
- **OpenAPI 3.0.3 Documentation**: Expanded specification to 83 fully documented REST endpoints.
- **Test Coverage**: Achieved 86.74% statement coverage, 90.13% function coverage across 9 test suites and 143 passing unit and Supertest integration tests.

---

## Version 3.0.0 (Sprint 3 — HRMS Time, Attendance, Leave, Shift & Holiday Management)

### Date
2026-10-12

### Added
- **Shifts Module (`shifts` table, `src/modules/shifts`)**:
  - Organization-scoped work shifts (`name`, `description`, `startTime`, `endTime`, `graceMinutes`, `workingDays` JSON, `isDefault`, `isActive`).
  - Automatic default shift switching (`unsetDefaultShifts`) when setting a new default shift.
  - Deletion guard preventing removal of shifts with assigned employees.
  - **Shift Utilization Report (`GET /api/v1/shifts/utilization-report`)** aggregating assigned employee counts, attendance log counts, average work minutes, average late minutes, and total overtime minutes per shift.
- **Holidays Module (`holidays` table, `src/modules/holidays`)**:
  - Organization holiday calendar (`name`, `date`, `holidayType`: `NATIONAL | STATE | REGIONAL | COMPANY | OPTIONAL`, `isOptional`, `description`).
  - **12-Month Holiday Calendar API (`GET /api/v1/holidays/calendar`)** grouping holidays by month (`1..12`) with mandatory vs optional counts.
- **Attendance Module (`attendance_logs` table, `src/modules/attendance`)**:
  - Check-in (`POST /api/v1/attendance/check-in`) and Check-out (`POST /api/v1/attendance/check-out`) with strict business rules:
    - Rule 1: Prevents duplicate check-in on the same attendance date (`ATTENDANCE_ALREADY_CHECKED_IN`).
    - Rule 2: Enforces check-in before check-out (`ATTENDANCE_NOT_CHECKED_IN`) and prevents duplicate check-out (`ATTENDANCE_ALREADY_CHECKED_OUT`).
    - Rule 3: Calculates attendance date and local time minutes from midnight using `OrganizationSetting.timezone`.
    - Rule 4 & 5: Computes `workMinutes = checkOut - checkIn` and `lateMinutes = checkIn - shiftStart` when exceeding `shift.graceMinutes`.
    - Rule 6 & 7: Automatically classifies status (`PRESENT` >= 8h, `LATE` >= 8h with `lateMinutes > 0`, `HALF_DAY` >= 4h & < 8h, `ABSENT` < 4h) and calculates `overtimeMinutes` (`workMinutes > shiftDurationMinutes`).
    - Shift fallback: Uses employee's assigned shift (`Employee.shiftId`) or falls back to the organization's default shift.
  - **Attendance Regularization (`PATCH /api/v1/attendance/:id/regularize`)** for HR/Managers with recalculated work/overtime metrics and audit metadata (`regularized`, `regularizedBy`, `regularizedAt`).
  - **Employee Attendance Timeline (`GET /api/v1/attendance/timeline/:employeeId`)** with **Auto Holiday Detection**, **Auto Week-Off Detection** (from shift `workingDays`), and **Approved Leave Detection** (`ON_LEAVE`).
- **Leaves Module (`leave_types`, `leave_balances`, `leave_requests` tables, `src/modules/leaves`)**:
  - Leave Types catalog (`GET/POST/PATCH/DELETE /api/v1/leaves/types`) with `annualQuota`, `isPaid`, `carryForwardAllowed`.
  - Leave Balance allocation (`POST /api/v1/leaves/balances/allocate`) and **Leave Balance Summary APIs** (`GET /api/v1/leaves/balances/me`, `GET /api/v1/leaves/balances/:employeeId`).
  - Leave Request & Manager Approval Chain (`POST /api/v1/leaves`, `PATCH /api/v1/leaves/:id/approve`, `PATCH /api/v1/leaves/:id/reject`, `PATCH /api/v1/leaves/:id/cancel`):
    - Validates sufficient `availableDays` before creating a `PENDING` request and reserves `pendingDays` atomically.
    - Auto-assigns `managerId = employee.managerId` and verifies that only the reporting manager, `HR_MANAGER`, `ADMIN`, `ORGANIZATION_OWNER`, or `SUPER_ADMIN` can approve or reject.
    - **Transactional Leave Approval (`prisma.$transaction`)**: Atomically updates `leave_request` (`APPROVED`), deducts `leave_balance` (`pendingDays` -> `usedDays`), upserts `attendance_logs` as `ON_LEAVE` for each leave date, and writes an `audit_logs` record.
    - Rejection and cancellation restore reserved/used leave balances inside database transactions.
  - **Leave Calendar View (`GET /api/v1/leaves/calendar`)** and **Employee Leave History (`GET /api/v1/leaves/history/:employeeId`)**.
- **11 New RBAC Permissions (39 Total)**: Added `attendance.checkin`, `attendance.read`, `attendance.manage`, `shift.manage`, `holiday.read`, `holiday.manage`, `leave.request`, `leave.read`, `leave.approve`, `leave.manage`, and `audit.read`.

---

## Version 2.0.0 (Sprint 2 — HRMS Core Foundation)

### Date
2026-10-12

### Added
- **HRMS Feature Flag Enforcement**: Protected all HRMS routes (`requireFeature(FeatureFlagKey.HRMS)`) and service methods (`featuresService.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS)`), returning HTTP `403` `"HRMS module is not enabled."` when disabled.
- **Departments Module (`departments` table)**: Hierarchical department management with `parent_department_id`, circular hierarchy detection, pagination, search, sorting, and `GET/POST/PATCH/DELETE /api/v1/departments`.
- **Teams Module (`teams` table)**: Department-linked team management with `team_lead_id`, pagination, search, sorting, and `GET/POST/PATCH/DELETE /api/v1/teams`.
- **Designations Module (`designations` table)**: Career level and job title catalog (`title`, `level`, `description`) with `GET/POST/PATCH/DELETE /api/v1/designations`.
- **Employees Module (`employees` table)**: Employee directory with auto-generated sequential `EMP-000001` codes, self-referencing manager hierarchy (`manager_id`), circular reporting prevention, multi-field search (by Name, Employee Code, Department, Team, Designation), and `GET /api/v1/employees/:id/reporting-tree`.
- **Employee Skills (`employee_skills` table)**: Skill tracking CRUD (`GET/POST/PATCH/DELETE /api/v1/employees/:id/skills`).
- **Employee Documents (`employee_documents` table)**: Document upload and deletion (`GET/POST/DELETE /api/v1/employees/:id/documents`) backed by `CloudinaryStorageService` (`src/core/storage/cloudinary.service.ts`).
- **Employee Assets (`employee_assets` table)**: Hardware and access asset tracking (`GET/POST/PATCH/DELETE /api/v1/employees/:id/assets`).
- **16 New RBAC Permissions**: Added `department.create|read|update|delete`, `team.create|read|update|delete`, `designation.create|read|update|delete`, and `employee.create|read|update|delete`.

---

## Version 1.5.0 (Sprint 1.5 — Infrastructure Foundation)

### Date
2026-10-11

### Added
- Audit Logging System (`audit_logs` table, `AuditService`, `AuditRepository`, `AuditMiddleware`).
- Request Tracking (`AsyncLocalStorage`, `X-Request-Id`).
- Structured Logging (`application.log`, `error.log`, `audit.log` + secret redaction).
- Swagger / OpenAPI Documentation (`/api/docs`).
- Health Check APIs (`/health`, `/health/database`, `/health/application`).
- Feature Flag System (`organization_features` table) & Organization Settings (`organization_settings` table).
- Jest + Supertest Testing Framework.

---

## Version 1.0.0 (Sprint 1 — Core Auth, Multi-Tenancy & RBAC)

### Date
2026-10-11

### Added
- Multi-tenant database schema (`organizations`, `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `user_sessions`).
- Authentication, Organization Management, Role-Based Access Control, and User Management modules.

# NEXUS AI — Multi-Tenant SaaS Platform (v9.0.0 — Sprints 1 through 9)

Production-grade Modular Monolith backend for **NEXUS AI** built with **Node.js, Express.js, TypeScript, Prisma ORM, MySQL, JWT + Refresh Token Rotation, bcrypt, Zod, Winston, Swagger/OpenAPI 3.0.3, Jest, and Supertest**.

---

## Completed Sprints & Modules

1. **Sprint 1 — Core Authentication, Organization Management & RBAC**
   - Authentication (`register`, `login`, `refresh-token` rotation, `logout`, `forgot-password`, `reset-password`, `accept-invite`, `me`)
   - Organization Management (`organizations`)
   - Role-Based Access Control (`roles`, `permissions`, `user_roles`, `role_permissions` — 8 system roles, 108 permissions)
   - User Management (`users`)
2. **Sprint 1.5 — Infrastructure Foundation**
   - Audit Logging (`audit_logs` table, `logs/audit.log`, `AuditService`, `AuditMiddleware`, `audit.read` permission)
   - Request Tracking (`AsyncLocalStorage`, `X-Request-Id`)
   - Structured Logging (`application.log`, `error.log`, `audit.log` + secret redaction)
   - Swagger / OpenAPI Documentation (`/api/docs` & `/api/docs.json` — 199 documented paths)
   - Health Check APIs (`/health`, `/health/database`, `/health/application`)
   - Feature Flag System (`organization_features` table, dual feature flag protection across modules)
   - Organization Settings (`organization_settings` table)
3. **Sprint 2 — HRMS Core Foundation (Gated by `FeatureFlagKey.HRMS`)**
   - Departments (`departments`), Teams (`teams`), Designations (`designations`)
   - Employees (`employees`) with auto-generated `EMP-000001` codes, self-referencing manager hierarchy, and `GET /api/v1/employees/:id/reporting-tree`
   - Employee Skills (`employee_skills`), Employee Documents (`employee_documents` via Cloudinary abstraction), Employee Assets (`employee_assets`)
4. **Sprint 3 — HRMS Time, Attendance, Leave, Shift & Holiday Management (Gated by `FeatureFlagKey.HRMS`)**
   - **Shifts (`shifts`)**: CRUD APIs, default shift management, and Shift Utilization Report (`GET /api/v1/shifts/utilization-report`)
   - **Holidays (`holidays`)**: CRUD APIs and 12-month Holiday Calendar API (`GET /api/v1/holidays/calendar`)
   - **Attendance (`attendance_logs`)**: Timezone-aware check-in (`POST /api/v1/attendance/check-in`), check-out (`POST /api/v1/attendance/check-out`), work/late/overtime calculation, auto-status classification (`PRESENT`, `LATE`, `HALF_DAY`, `ABSENT`, `ON_LEAVE`, `HOLIDAY`, `WEEK_OFF`), HR/Manager Regularization (`PATCH /api/v1/attendance/:id/regularize`), and Employee Attendance Timeline (`GET /api/v1/attendance/timeline/:employeeId`)
   - **Leaves (`leave_types`, `leave_balances`, `leave_requests`)**: Leave types CRUD, annual balance allocation & summary APIs, leave request creation with manager approval chain, transactional leave approval (`prisma.$transaction`), rejection, cancellation, Leave Calendar View (`GET /api/v1/leaves/calendar`), and Employee Leave History (`GET /api/v1/leaves/history/:employeeId`)
5. **Sprint 4 — Payroll, Compensation, Benefits & Workforce Finance Platform (Gated by `HRMS` & `PAYROLL`)**
   - **Salary Components (`salary_components`)**: Catalog of earnings, deductions, bonuses, reimbursements, and allowances with percentage and fixed calculation options
   - **Salary Structures (`salary_structures`, `salary_structure_items`)**: Grade pay templates and total deduction capping safeguards
   - **Employee Salary & Revisions (`employee_salaries`, `salary_revisions`)**: Active employee CTC management with revision tracking and negative salary prevention
   - **Payroll Cycles (`payroll_cycles`)**: Monthly and adhoc pay window cycles (`DRAFT`, `PROCESSING`, `COMPLETED`, `LOCKED`)
   - **Enterprise Payroll Engine (`payroll_runs`)**: Batch execution synthesizing attendance, paid leaves, holidays, week-offs, loss of pay (LWP), statutory deductions, reimbursements, and loan recovery in atomic Prisma transactions. Dry-run preview (`POST /api/v1/payroll/preview`), batch execution (`POST /api/v1/payroll/process`), and immutable locking (`POST /api/v1/payroll/lock`)
   - **Payslips (`payslips`)**: Personal employee portal access (`GET /api/v1/payslips/me`), authorization isolation, and download data with numeric net salary to English words conversion
   - **Reimbursements (`reimbursements`)**: Employee expense submission and manager approval chain
   - **Loans & Advances (`employee_loans`)**: Loan disbursals, EMI deduction schedules, and automated payroll recovery
   - **Compensation Analytics & Simulator**: Financial dashboard (`GET /api/v1/compensation/dashboard`), job/level benchmarking (`GET /api/v1/compensation/benchmark`), and what-if increment budget simulator (`GET /api/v1/compensation/increment-simulator`)
6. **Sprint 5 — Performance Management, OKRs, KPI Tracking, Appraisals, 360 Feedback, Talent Management & Workforce Intelligence (Gated by `HRMS` & `PERFORMANCE`)**
   - **Goals (`goals`, `goal_updates`)**: Multi-tier goal creation (`INDIVIDUAL`, `TEAM`, `DEPARTMENT`, `ORGANIZATION`), progress updates, and automatic status transitions (`ON_TRACK`, `AT_RISK`, `COMPLETED`)
   - **OKRs (`objectives`, `key_results`)**: Quarterly organizational/departmental objectives with child key results and real-time rollup progress
   - **KPIs (`kpi_templates`, `employee_kpis`)**: KPI template library, employee assignments with customized target weights, achievement calculators, and overall weighted scorecards
   - **Appraisals & Reviews (`review_cycles`, `performance_reviews`, `self_assessments`, `manager_reviews`)**: Full cycle lifecycle, automated appraisal batch generation, structured self-assessments, manager reviews, and 1.0-5.0 final ratings
   - **360-Degree Feedback (`feedback_requests`, `feedback_responses`)**: Multi-rater continuous feedback with anonymous reviewer identity protection
   - **Talent Management & 9-Box Matrix (`talent_profiles`)**: 9-Box matrix categorization (`FUTURE_LEADER` through `LOW_PERFORMER`), predictive attrition risk engine, and promotion readiness scoring
   - **Workforce Intelligence & Promotions (`promotion_recommendations`)**: Composite 0-100 Performance Score engine (Goal 25%, KPI 25%, ManagerRating 25%, Attendance 10%, PeerRating 10%, SelfAssessment 5%), executive analytics summary, and end-to-end promotion pipeline
7. **Sprint 6 — Project, Task, Client Management, Timesheets, Resource Allocation, Utilization & Workforce Forecasting (Gated by `HRMS` & `WORKFORCE`)**
   - **Clients (`clients`, `client_contacts`)**: Enterprise client portfolio, contracts, contacts, and delivery engagement metrics.
   - **Projects (`projects`, `project_members`, `project_milestones`)**: Multi-tier projects with budget, milestone delivery tracking, delivery dashboard, and real-time dynamic Health Engine (`GREEN`/`AMBER`/`RED`).
   - **Tasks & Kanban (`tasks`, `task_comments`, `task_attachments`)**: Project tasks, parent-child hierarchies, full kanban status columns (`BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `BLOCKED`, `COMPLETED`), rich comments, and document attachments.
   - **Timesheets & Anti-Fraud Engine (`timesheets`, `timesheet_entries`)**: Weekly timesheet submission (`DRAFT` $\rightarrow$ `SUBMITTED` $\rightarrow$ `APPROVED`/`REJECTED`), billable vs non-billable classification, project budget and task actual hours reconciliation, and strict anti-fraud audit state transitions.
   - **Resource Allocation & Capacity Planning (`resource_allocations`)**: Real-time allocation capping ($\le 100\%$), capacity classification (`AVAILABLE`, `PARTIALLY_AVAILABLE`, `UNAVAILABLE`), Bench Management Engine (bench days and cost calculations), and multi-criteria weighted Skill Matching Engine.
   - **Utilization Management (`utilization`)**: Comprehensive workforce utilization metrics ($(\text{Billable Hours} / \text{Capacity Hours}) \times 100$), organization/department/staff breakdown, and target benchmarking.
   - **Project Financial Intelligence (`project_budgets`, `project_expenses`, `project_revenue`)**: Budget tracking, actual cost accumulation, milestone revenue recognition, burn rate forecasting, and project profitability/gross margin analytics.
   - **Workforce Forecasting & Predictive Intelligence (`workforce_forecasts`)**: 30, 60, 90, 180-day FTE resource demand forecasting, hiring gap identification, and organization skill gap deficit analysis.
8. **Sprint 7 — Recruitment & Talent Acquisition Suite (Gated by `HRMS` & `RECRUITMENT`)**
   - **Job Requisitions (`job_requisitions`)**: Requisition workflows, budget limits, target hire dates, and automated `REQ-XXXXX` code allocation.
   - **Job Postings (`job_postings`)**: Multi-channel distribution (`INTERNAL`, `CAREERS_PAGE`, `LINKEDIN`, `EXTERNAL_BOARD`) with SEO slugs.
   - **Candidates & Activity Timeline (`candidates`, `candidate_activities`)**: Unified applicant repository and chronological activity audit ledger (`GET /api/v1/candidates/:id/timeline`).
   - **Communication Center (`candidate_messages`, `communication_templates`, `communication_logs`)**: Email, SMS, WhatsApp-ready, and call notes logging.
   - **ATS Pipeline & Kanban (`job_applications`, `application_stages`)**: Multi-stage application lifecycle tracking (`APPLIED` through `HIRED`).
   - **Assessment Engine (`assessments`, `assessment_templates`, `assessment_questions`, `assessment_attempts`, `assessment_results`)**: Coding, MCQ, aptitude, behavioral, and language tests with automated evaluation.
   - **Interviews & Consensus (`interviews`, `interview_panels`, `interview_scorecards`)**: Multi-round scheduling, scorecards, and consensus recommendation synthesis.
   - **Job Offers & Approval Chains (`job_offers`, `offer_approvals`)**: Compensation band protection and multi-tier approval routing (`HR_MANAGER`, `FINANCE_DIRECTOR`, `VP_ENGINEERING`).
   - **Referrals & Talent Pools (`candidate_referrals`, `talent_pools`, `talent_pool_candidates`)**: Referral tracking and candidate sourcing talent pools.
   - **Recruiter Management (`recruiters`, `recruiter_metrics`)**: Performance metrics, capacity tracking, and recruiter leaderboards (`GET /api/v1/recruiters/leaderboard`).
   - **Internal Mobility (`internal_job_postings`, `internal_applications`, `career_moves`)**: Existing employee transfer, promotion, and career progression tracking.
   - **Succession Pipeline (`succession_plans`, `succession_candidates`)**: Critical role vacancy risk analysis (`GET /api/v1/succession/:id/risk`) and bench depth evaluation.
   - **Onboarding & Employee Conversion (`onboarding_workflows`, `onboarding_tasks`)**: Atomic transactional conversion from hired candidate to employee (`User`, `Employee`, `Salary`, `Workflow`).
   - **Hiring Analytics & Forecasting**: Comprehensive recruitment analytics, time-to-fill, offer acceptance rates, and 30/60/90/180-day hiring demand forecasting.
9. **Sprint 8 — Learning Management System (LMS), Skills Intelligence, Certifications, Career Development & Leadership Readiness (Gated by `HRMS` & `LEARNING`)**
   - **Courses & Curriculum (`courses`, `course_categories`, `course_modules`, `course_contents`, `course_assessments`, `course_assessment_questions`)**: Full curriculum structure, rich multimedia lessons, passing grade criteria, and course publishing lifecycle.
   - **Learner Enrollments & Progress Tracking (`course_enrollments`, `course_progress`, `course_assessment_attempts`, `course_assessment_results`)**: Granular progress computation, assessment attempt logs, and auto-issue certificates.
   - **Learning Paths (`learning_paths`, `learning_path_steps`, `learning_path_enrollments`)**: Structured career development paths with sequential course prerequisites.
   - **Certification Management (`certifications`, `employee_certifications`)**: Internal/external certificate catalog, cryptographic certificate numbering (`NX-CERT-YYYY-XXXXX`), validity expiry calculation, and public verification API.
   - **Training Events (`training_events`, `training_attendances`)**: ILT and VLT workshop management, attendance recording, and interactive training calendar.
   - **Skills Intelligence (`skill_gap_profiles`, `skill_gap_items`, `learning_recommendations`)**: Benchmark skill gap evaluation, promotion readiness scoring, and AI-driven personalized learning recommendations.
   - **Leadership Development (`leadership_programs`, `leadership_participants`, `leadership_profiles`, `succession_nominations`)**: Executive leadership programs, 5-dimension competency evaluation, succession nomination ranking, and flight risk tracking.
   - **Learning Analytics (`learning_analytics`)**: Executive learning KPIs, department learning indices, skill growth trends, and training compliance audit reports.
10. **Sprint 9 — Enterprise Document Management System (DMS), Document Governance, Digital Signatures, Compliance, Retention Management & Document Intelligence (Gated by `HRMS` & `DOCUMENT_MANAGEMENT`)**
   - **Core Document Management (`documents`, `document_categories`, `document_folders`, `document_tags`, `document_metadata`)**: Central enterprise document registry, auto-generated sequential codes (`DOC-YYYY-XXXXX`), hierarchical taxonomy, folder structures, cross-functional tags, and dynamic metadata store.
   - **Version Control & Rollback Engine (`document_versions`)**: Immutable version history supporting major/minor revisions, automated semantic versioning (1.0 -> 1.1 / 2.0), SHA-256 cryptographic checksums, change summary logging, and safe rollbacks.
   - **Digital Signatures Engine (`document_signatures`)**: Cryptographic document signing using SHA-256 hashing across document checksum, signer identity, timestamp, IP, and organization ID, generating immutable verification certificates and audit trails.
   - **Approval Workflows (`document_approvals`, `document_review_history`)**: Sequential multi-step approval workflows, approval lock safeguards, reviewer comments, and chain consensus evaluation (`PENDING`, `APPROVED`, `REJECTED`).
   - **Retention & Compliance Management (`document_retention_policies`, `document_retention_events`)**: Automated retention calculation by document type, active legal hold protection preventing modification or purge, and compliance rate auditing.
   - **Document Expiry Rules & Notifications (`document_expiry_rules`, `document_notifications`)**: Proactive multi-tier expiration countdown evaluation (90, 60, 30, 7, 0 days) for compliance-critical records (passports, visas, NDAs, contracts).
   - **Document Collaboration & Security (`document_comments`, `document_shares`, `document_permissions`, `document_access_logs`, `document_audit_events`)**: Threaded document comments, secure time-bound token sharing with password protection, role/user-level permission overrides, and comprehensive view/download access logs.
   - **Enterprise Search & Analytics (`document_search_index`, `document_analytics_snapshots`)**: High-performance multi-attribute search relevance scoring engine (+100 document number, +40 title, +20 tags, +15 category, +10 metadata) and executive analytics snapshots (storage usage, active approvals, retention compliance rate).

---

## Quick Start & Commands

```bash
# Install dependencies
npm install

# Generate Prisma Client & run migrations
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# Run TypeScript check, ESLint, and Jest test suite with coverage
npm run typecheck
npm run lint
npm run test

# Sync & verify documentation
npm run docs:generate

# Start development server
npm run dev
```

---

## Verification Summary

| Metric | Status | Result |
| :--- | :--- | :--- |
| TypeScript Strict Compilation (`npm run typecheck`) | **PASS** | 0 errors |
| ESLint Strict Linting (`npm run lint`) | **PASS** | 0 errors, 0 warnings |
| Sprint 9 Test Suites (`npx jest sprint9`) | **PASS** | 4/4 test suites passed (77/77 tests passed, 100%) |
| Sprint 9 Services & Engines Line Coverage | **PASS** | 92.51% (Engines: 95.55%, Domain: 90.86%) |
| Documented OpenAPI Endpoints (`/api/docs`) | **PASS** | 256 endpoints across 12 document tags |
| RBAC Permissions Active | **PASS** | 127 permissions across 9 system roles |
| Feature Flags Active | **PASS** | 13 feature flags (`DOCUMENT_MANAGEMENT` dual-gated with `HRMS`) |
#   N E X U S - A I  
 #   N E X U S - A I  
 #   N E X U S - A I _ D E C  
 
# NEXUS AI — System Architecture (v7.0.0)

## 1. Folder Structure

```text
NEXUS-AI/
├── docs/
│   ├── API_STANDARD.md
│   ├── ARCHITECTURE.md
│   ├── CHANGELOG.md
│   └── PROJECT_STATUS.md
├── logs/
│   ├── application.log
│   ├── audit.log
│   └── error.log
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   ├── core/
│   │   ├── auth/
│   │   ├── context/
│   │   ├── docs/
│   │   ├── exceptions/
│   │   ├── logger/
│   │   ├── rbac/
│   │   ├── storage/
│   │   ├── swagger/
│   │   └── utils/
│   ├── middleware/
│   │   ├── audit.middleware.ts
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── feature-flag.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   ├── request-tracking.middleware.ts
│   │   └── tenant.middleware.ts
│   ├── modules/
│   │   ├── applications/
│   │   ├── assessments/
│   │   ├── attendance/
│   │   ├── audit/
│   │   ├── auth/
│   │   ├── candidates/
│   │   ├── clients/
│   │   ├── compensation/
│   │   ├── departments/
│   │   ├── designations/
│   │   ├── employee-salary/
│   │   ├── employees/
│   │   ├── features/
│   │   ├── feedback/
│   │   ├── goals/
│   │   ├── health/
│   │   ├── hiring-analytics/
│   │   ├── holidays/
│   │   ├── internal-mobility/
│   │   ├── interviews/
│   │   ├── job-postings/
│   │   ├── kpis/
│   │   ├── leaves/
│   │   ├── loans/
│   │   ├── offers/
│   │   ├── okrs/
│   │   ├── onboarding/
│   │   ├── organizations/
│   │   ├── payroll/
│   │   ├── payroll-cycles/
│   │   ├── payslips/
│   │   ├── performance/
│   │   ├── project-finance/
│   │   ├── projects/
│   │   ├── recruiters/
│   │   ├── recruitment-engines/
│   │   ├── referrals/
│   │   ├── reimbursements/
│   │   ├── requisitions/
│   │   ├── resources/
│   │   ├── reviews/
│   │   ├── roles/
│   │   ├── salary-components/
│   │   ├── salary-structures/
│   │   ├── settings/
│   │   ├── shifts/
│   │   ├── succession/
│   │   ├── talent/
│   │   ├── talent-pools/
│   │   ├── tasks/
│   │   ├── teams/
│   │   ├── timesheets/
│   │   ├── users/
│   │   ├── utilization/
│   │   └── workforce-planning/
│   ├── types/
│   │   └── express.d.ts
│   ├── validation/
│   │   └── validate.middleware.ts
│   ├── app.ts
│   └── server.ts
└── tests/
    ├── integration/
    └── unit/
```

---

## 2. Database Architecture (95 Tables)

NEXUS AI uses a shared-database, shared-schema **Multi-Tenant Relational Architecture** on **MySQL** managed via **Prisma ORM**. Every tenant-scoped entity carries an indexed `organization_id` foreign key referencing `organizations(id)`.

### Core & Infrastructure Tables (10 Tables)
1. **`organizations`**: Tenant root record (`id`, `name`, `slug`, `domain`, `industry`, `size`, `logo_url`, `settings`, `is_active`).
2. **`users`**: Tenant members (`id`, `organization_id`, `email`, `password_hash`, `first_name`, `last_name`, `status`).
3. **`roles`**: Organization-scoped roles (`id`, `organization_id`, `name`, `description`, `is_system`).
4. **`permissions`**: Platform permission catalog (`108` system permissions across core, HRMS, payroll, performance, workforce, and recruitment modules).
5. **`user_roles`**: Join table mapping `users` to `roles`.
6. **`role_permissions`**: Join table mapping `roles` to `permissions`.
7. **`user_sessions`**: Stateful refresh token store with `token_family` rotation & reuse detection.
8. **`audit_logs`**: Immutable compliance and action log (`organization_id`, `user_id`, `request_id`, `action`, `resource`, `resource_id`, `old_value_json`, `new_value_json`, `ip_address`).
9. **`organization_features`**: Per-tenant feature toggles (`feature_key`, `is_enabled`).
10. **`organization_settings`**: Structured tenant localization & UI settings (`timezone`, `date_format`, `currency`, `language`, `theme`).

### HRMS Core Foundation Tables (7 Tables — Sprint 2)
11. **`departments`**: Hierarchical organization departments (`id`, `organization_id`, `parent_department_id`, `name`, `description`, `status`).
12. **`teams`**: Departmental teams (`id`, `organization_id`, `department_id`, `name`, `description`, `team_lead_id`, `status`).
13. **`designations`**: Job titles and seniority levels (`id`, `organization_id`, `title`, `level`, `description`).
14. **`employees`**: Core employee profile (`id`, `organization_id`, `user_id`, `employee_code` (`EMP-000001`), `department_id`, `team_id`, `designation_id`, `manager_id`, `shift_id`, `joining_date`, `employment_type`, `status`).
15. **`employee_skills`**: Employee skill matrix (`id`, `employee_id`, `skill_name`, `skill_level`).
16. **`employee_documents`**: Employee uploaded documents (`id`, `employee_id`, `document_type`, `file_url`, `uploaded_at`) via Cloudinary abstraction.
17. **`employee_assets`**: Assigned company hardware & access assets (`id`, `employee_id`, `asset_name`, `asset_serial`, `assigned_date`).

### HRMS Time, Attendance, Leave, Shift & Holiday Tables (6 Tables — Sprint 3)
18. **`shifts`**: Work shift schedules (`id`, `organization_id`, `name`, `description`, `start_time`, `end_time`, `grace_minutes`, `working_days` JSON, `is_default`, `is_active`).
19. **`holidays`**: Organization holiday calendar (`id`, `organization_id`, `name`, `date`, `holiday_type`, `is_optional`, `description`).
20. **`attendance_logs`**: Daily employee attendance logs (`id`, `organization_id`, `employee_id`, `shift_id`, `attendance_date`, `check_in_at`, `check_out_at`, `work_minutes`, `overtime_minutes`, `late_minutes`, `status`, `ip_address`, `notes`, `regularized`, `regularized_by`, `regularized_at`). Unique constraint on `(employee_id, attendance_date)`.
21. **`leave_types`**: Organization leave policies (`id`, `organization_id`, `name`, `code`, `description`, `annual_quota`, `is_paid`, `carry_forward_allowed`, `is_active`). Unique constraint on `(organization_id, code)`.
22. **`leave_balances`**: Annual employee leave ledger (`id`, `organization_id`, `employee_id`, `leave_type_id`, `year`, `allocated_days`, `used_days`, `pending_days`, `available_days`). Unique constraint on `(employee_id, leave_type_id, year)`.
23. **`leave_requests`**: Employee leave workflow & approval history (`id`, `organization_id`, `employee_id`, `leave_type_id`, `manager_id`, `start_date`, `end_date`, `total_days`, `reason`, `status`, `approved_by_id`, `review_comment`, `reviewed_at`).

### Payroll, Compensation & Workforce Finance Tables (10 Tables — Sprint 4)
24. **`salary_components`**: Salary components catalog (`id`, `organization_id`, `name`, `code`, `component_type`, `calculation_type`, `is_taxable`, `is_active`, `description`).
25. **`salary_structures`**: Salary structure definitions (`id`, `organization_id`, `name`, `description`, `is_active`).
26. **`salary_structure_items`**: Line items within salary structures (`id`, `salary_structure_id`, `salary_component_id`, `value`, `value_type`, `display_order`).
27. **`employee_salaries`**: Employee active salary assignments (`id`, `organization_id`, `employee_id`, `salary_structure_id`, `annual_ctc`, `monthly_gross`, `monthly_net_expected`, `effective_from`, `effective_to`, `is_active`).
28. **`salary_revisions`**: Immutable salary revision history (`id`, `organization_id`, `employee_id`, `previous_ctc`, `new_ctc`, `effective_date`, `reason`, `approved_by_id`).
29. **`payroll_cycles`**: Monthly/adhoc payroll periods (`id`, `organization_id`, `name`, `month`, `year`, `start_date`, `end_date`, `status`, `processed_at`).
30. **`payroll_runs`**: Processed payroll calculation records (`id`, `organization_id`, `payroll_cycle_id`, `employee_id`, `attendance_days`, `leave_days`, `paid_days`, `lwp_days`, `gross_salary`, `total_allowances`, `total_bonuses`, `total_deductions`, `net_salary`, `status`, `processed_at`, `audit_breakdown_json`).
31. **`payslips`**: Generated employee payslips (`id`, `organization_id`, `payroll_run_id`, `employee_id`, `month`, `year`, `pdf_url`, `generated_at`).
32. **`reimbursements`**: Employee expense claims (`id`, `organization_id`, `employee_id`, `title`, `category`, `amount`, `receipt_url`, `reason`, `status`, `approved_by_id`, `review_comment`, `reviewed_at`).
33. **`employee_loans`**: Company loan & advance tracking (`id`, `organization_id`, `employee_id`, `title`, `principal_amount`, `interest_percentage`, `monthly_deduction`, `remaining_amount`, `start_date`, `end_date`, `status`).

### Performance Management, OKRs, 360 Feedback & Talent Tables (14 Tables — Sprint 5)
34. **`goals`**: Corporate, departmental, and individual goals (`id`, `organization_id`, `employee_id`, `department_id`, `team_id`, `title`, `description`, `goal_type`, `target_value`, `current_value`, `progress_percentage`, `status`, `start_date`, `due_date`).
35. **`goal_updates`**: Immutable progress log for goals (`id`, `goal_id`, `employee_id`, `comment`, `progress_percentage`, `created_at`).
36. **`objectives`**: OKR strategic objectives (`id`, `organization_id`, `employee_id`, `title`, `description`, `quarter`, `year`, `status`).
37. **`key_results`**: Measurable quantitative milestones under objectives (`id`, `objective_id`, `title`, `target_value`, `current_value`, `progress_percentage`, `status`).
38. **`kpi_templates`**: Organization KPI catalog (`id`, `organization_id`, `name`, `description`, `unit`, `weight`, `is_active`).
39. **`employee_kpis`**: Assigned employee KPIs (`id`, `organization_id`, `employee_id`, `kpi_template_id`, `target_value`, `actual_value`, `achievement_percentage`, `weight`).
40. **`review_cycles`**: Appraisal review cycles (`id`, `organization_id`, `name`, `review_type`, `start_date`, `end_date`, `status`).
41. **`performance_reviews`**: Individual employee appraisals (`id`, `organization_id`, `review_cycle_id`, `employee_id`, `manager_id`, `overall_rating`, `status`).
42. **`self_assessments`**: Employee self-evaluation submissions (`id`, `organization_id`, `review_id`, `employee_id`, `achievements`, `challenges`, `learning`, `improvements`, `future_goals`, `submitted_at`).
43. **`manager_reviews`**: Manager evaluation submissions (`id`, `organization_id`, `review_id`, `manager_id`, `rating`, `strengths`, `weaknesses`, `recommendations`, `promotion_recommended`, `submitted_at`).
44. **`feedback_requests`**: 360-degree feedback requests (`id`, `organization_id`, `review_id`, `employee_id`, `reviewer_id`, `feedback_type`, `anonymous`, `status`).
45. **`feedback_responses`**: Submitted 360 feedback reviews (`id`, `feedback_request_id`, `rating`, `comments`, `submitted_at`).
46. **`talent_profiles`**: 9-Box Matrix intelligence profiles (`id`, `organization_id`, `employee_id`, `performance_score`, `potential_score`, `talent_category`, `attrition_risk`, `promotion_readiness`).
47. **`promotion_recommendations`**: Promotion nominations (`id`, `organization_id`, `employee_id`, `current_designation_id`, `recommended_designation_id`, `readiness_score`, `status`, `recommended_by`).

### Project & Workforce Management Tables (16 Tables — Sprint 6)
48. **`clients`**: Enterprise client entities (`id`, `organization_id`, `name`, `industry`, `status`, `contract_value`).
49. **`client_contacts`**: Client executive contacts directory (`id`, `client_id`, `name`, `email`, `phone`, `role`, `is_primary`).
50. **`projects`**: Projects with budget, dates, health metrics, and completion percentage (`id`, `organization_id`, `client_id`, `name`, `code`, `budget`, `status`, `health`, `completion_percentage`).
51. **`project_members`**: Member allocations and project roles (`id`, `project_id`, `employee_id`, `role`, `allocation_percentage`, `start_date`, `end_date`).
52. **`project_milestones`**: Key delivery milestones and weights (`id`, `project_id`, `title`, `target_date`, `weight`, `status`).
53. **`tasks`**: Project work breakdown items with parent-child support (`id`, `organization_id`, `project_id`, `assignee_id`, `parent_task_id`, `title`, `priority`, `status`, `estimated_hours`, `actual_hours`).
54. **`task_comments`**: Task discussion logs (`id`, `task_id`, `employee_id`, `comment`).
55. **`task_attachments`**: Task documents and artifacts (`id`, `task_id`, `uploaded_by`, `file_name`, `file_url`, `file_type`, `file_size`).
56. **`timesheets`**: Weekly employee timesheet records (`id`, `organization_id`, `employee_id`, `week_start_date`, `week_end_date`, `status`, `total_hours_worked`, `billable_hours`, `submitted_at`, `approved_at`, `approved_by`).
57. **`timesheet_entries`**: Daily timesheet task work logs (`id`, `timesheet_id`, `project_id`, `task_id`, `date`, `hours_worked`, `billable_hours`, `is_billable`, `description`).
58. **`resource_allocations`**: Capacity allocation ledger capped at 100% (`id`, `employee_id`, `project_id`, `allocation_percentage`, `allocation_type`, `start_date`, `end_date`).
59. **`project_budgets`**: Budget planning and burn tracking (`id`, `project_id`, `planned_budget`, `actual_cost`, `forecast_cost`, `remaining_budget`, `burn_rate`).
60. **`project_expenses`**: Direct and operational project expenditures (`id`, `project_id`, `category`, `amount`, `expense_date`, `description`).
61. **`project_revenue`**: Milestone billing and revenue realization (`id`, `project_id`, `milestone_id`, `invoice_amount`, `received_amount`, `pending_amount`, `invoice_date`).
62. **`employee_skills`**: Workforce skill matrix with proficiency levels and experience.
63. **`workforce_forecasts`**: 30, 60, 90, 180-day FTE workforce forecasts (`id`, `organization_id`, `forecast_date`, `resource_demand`, `resource_capacity`, `hiring_gap`, `forecast_type`).

### Recruitment & Talent Acquisition Tables (32 Tables — Sprint 7)
64. **`job_requisitions`**: Requisition codes (`REQ-XXXXX`), status, headcount, and budget band (`id`, `organization_id`, `department_id`, `designation_id`, `hiring_manager_id`, `recruiter_id`, `code`, `title`, `headcount`, `min_salary`, `max_salary`, `status`, `target_hire_date`).
65. **`job_postings`**: Multi-channel distribution (`id`, `organization_id`, `requisition_id`, `title`, `slug`, `channels` JSON, `status`, `published_at`, `expires_at`).
66. **`candidates`**: Central applicant profiles (`id`, `organization_id`, `first_name`, `last_name`, `email`, `phone`, `current_title`, `resume_url`, `source`, `status`).
67. **`candidate_activities`**: Immutable audit timeline (`id`, `candidate_id`, `actor_id`, `action`, `metadata` JSON, `created_at`).
68. **`candidate_messages`**: Outbound/inbound communication (`id`, `candidate_id`, `channel`, `direction`, `subject`, `body`, `sent_at`, `status`).
69. **`communication_templates`**: Pre-configured recruitment message templates (`id`, `organization_id`, `name`, `channel`, `subject`, `body`).
70. **`communication_logs`**: Communication delivery log (`id`, `candidate_message_id`, `provider`, `status`, `error_message`, `logged_at`).
71. **`job_applications`**: Applications linked to candidates & requisitions (`id`, `candidate_id`, `requisition_id`, `current_stage`, `rating`, `status`).
72. **`application_stages`**: Stage transition history (`id`, `application_id`, `stage`, `entered_at`, `left_at`, `notes`).
73. **`assessments`**: Candidate assessment assignments (`id`, `application_id`, `candidate_id`, `template_id`, `status`, `score`, `passed`, `due_date`).
74. **`assessment_templates`**: Assessment blueprints (`id`, `organization_id`, `title`, `type`, `duration_minutes`, `passing_score`).
75. **`assessment_questions`**: Questions linked to templates (`id`, `template_id`, `question_text`, `question_type`, `points`, `options` JSON, `correct_answer`).
76. **`assessment_attempts`**: Attempt tracking (`id`, `assessment_id`, `started_at`, `completed_at`, `score`).
77. **`assessment_results`**: Question-level answers and scores (`id`, `attempt_id`, `question_id`, `candidate_answer`, `is_correct`, `score`).
78. **`interviews`**: Multi-round interview sessions (`id`, `application_id`, `round_type`, `scheduled_start`, `scheduled_end`, `status`, `meeting_link`).
79. **`interview_panels`**: Interviewer panelists (`id`, `interview_id`, `interviewer_id`, `role`).
80. **`interview_scorecards`**: Panelist evaluations (`id`, `interview_id`, `interviewer_id`, `score`, `recommendation`, `feedback`, `submitted_at`).
81. **`job_offers`**: Formal job offers (`id`, `application_id`, `candidate_id`, `base_salary`, `joining_bonus`, `target_joining_date`, `status`, `valid_until`).
82. **`offer_approvals`**: Multi-tier approval records (`id`, `offer_id`, `approver_id`, `tier`, `status`, `comments`, `decided_at`).
83. **`candidate_referrals`**: Employee referral registry (`id`, `candidate_id`, `referrer_id`, `bonus_amount`, `bonus_paid`, `status`).
84. **`talent_pools`**: Proactive sourcing candidate pools (`id`, `organization_id`, `name`, `description`, `skills` JSON).
85. **`talent_pool_candidates`**: Join table mapping candidates to pools (`id`, `pool_id`, `candidate_id`, `added_at`, `notes`).
86. **`recruiters`**: Recruiter profiles & capacity (`id`, `organization_id`, `employee_id`, `capacity`, `is_active`).
87. **`recruiter_metrics`**: Recruiter performance snapshot (`id`, `recruiter_id`, `positions_managed`, `hires_completed`, `avg_time_to_fill`, `acceptance_rate`).
88. **`internal_job_postings`**: Postings for current staff (`id`, `organization_id`, `requisition_id`, `title`, `status`, `published_at`).
89. **`internal_applications`**: Current employee mobility applications (`id`, `employee_id`, `internal_posting_id`, `status`, `manager_notified`).
90. **`career_moves`**: Historical internal moves and promotions (`id`, `employee_id`, `from_department_id`, `to_department_id`, `from_designation_id`, `to_designation_id`, `effective_date`, `move_type`).
91. **`succession_plans`**: Critical role replacement plans (`id`, `organization_id`, `designation_id`, `current_holder_id`, `risk_level`, `notes`).
92. **`succession_candidates`**: Successors with readiness ratings (`id`, `plan_id`, `employee_id`, `readiness`, `rank`).
93. **`onboarding_workflows`**: Workflow initiated upon hire (`id`, `organization_id`, `candidate_id`, `employee_id`, `status`, `start_date`, `target_completion_date`).
94. **`onboarding_tasks`**: Tasks within onboarding (`id`, `workflow_id`, `title`, `category`, `due_date`, `status`, `verified_by_id`, `verified_at`).
95. **`communication_logs`**: Audit trail for candidate messaging delivery.

---

## 3. Authentication, RBAC & Multi-Tenant Pipeline

```text
HTTP Request
  → requestTrackingMiddleware (X-Request-Id + AsyncLocalStorage)
  → authenticate (JWT verification + session validation + live RBAC hydration)
  → enforceTenantIsolation (Organization scope validation)
  → requireFeature(FeatureFlagKey.HRMS) (Module feature flag gate 1)
  → requireFeature(FeatureFlagKey.RECRUITMENT) (Module feature flag gate 2)
  → requirePermissions(...) / requireAnyPermission(...) (RBAC guard)
  → validateRequest(...) (Zod schema validation)
  → Controller → Service → Repository → Prisma (MySQL)
```

---

## 4. Recruitment Suite & Business Engine Architecture

```text
                               ┌────────────────────────────────┐
                               │  Recruitment Intelligence Core │
                               │      Sprint 7 Suite Engines    │
                               └───────────────┬────────────────┘
                                               │
        ┌──────────────────────┬───────────────┴───────────────┬──────────────────────┐
        ▼                      ▼                               ▼                      ▼
┌────────────────┐     ┌────────────────┐             ┌────────────────┐     ┌────────────────┐
│   Assessment   │     │   Interview    │             │  Compensation  │     │ Offer Approval │
│ Scoring Engine │     │Consensus Engine│             │  Guard Engine  │     │     Engine     │
├────────────────┤     ├────────────────┤             ├────────────────┤     ├────────────────┤
│ MCQ / Coding / │     │ Panel Rollup   │             │ Requisition    │     │ Salary Band    │
│ Aptitude / Beh │     │ Score >= 3.5   │             │ Band Limits    │     │ Multi-Tier:    │
│ Automated Pct  │     │  -> STRONG_HIRE│             │ Max Threshold  │     │ HR -> Fin -> VP│
│ Passing Grade  │     │ Score >= 2.5   │             │ Strict Guard   │     │ Auto Hierarchy │
│ Ranking List   │     │  -> HIRE / NO  │             │ Exception Flag │     │ Approval Chain │
└────────────────┘     └────────────────┘             └────────────────┘     └────────────────┘
        │                      │                               │                      │
        └──────────────────────┼───────────────────────────────┴──────────────────────┘
                               │
        ┌──────────────────────┼───────────────────────────────┐
        ▼                      ▼                               ▼
┌────────────────┐     ┌────────────────┐             ┌────────────────┐
│  Recruitment   │     │  Candidate     │             │    Employee    │
│Forecast Engine │     │  Match Engine  │             │Conversion Engine│
├────────────────┤     ├────────────────┤             ├────────────────┤
│ 30/60/90/180 d │     │ Skill Overlap  │             │ Atomic Tx:     │
│ FTE Demand     │     │ Experience Fit │             │ User + EMP-Code│
│ Skill Deficit  │     │ Education Fit  │             │ Salary + Wf    │
│ Department Gap │     │ Match % Score  │             │ Status -> HIRED│
└────────────────┘     └────────────────┘             └────────────────┘
```

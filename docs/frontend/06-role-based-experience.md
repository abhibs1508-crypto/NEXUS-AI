# NEXUS AI — Role-Based Experience & Persona Specification

**Document Version:** `1.0.0`  
**Classification:** User Experience (UX) & Role-Based Workspaces  
**Target Roles:** Super Admin, Organization Admin, HR Manager, Recruiter, Payroll Officer, Manager, Employee, Executive  
**Status:** Approved Experience Specification  

---

## Executive Overview

NEXUS AI rejects the one-size-fits-all dashboard paradigm. Instead, the application shell dynamically re-configures its layout, default landing page, high-priority metric widgets, action toolbars, and contextual AI assistants based on the authenticated user's active **System Role**, **Assigned Permissions**, and **Tenant Feature Flags**.

```
+---------------------------------------------------------------------------------------------------------+
|                                    NEXUS AI ROLE EXPERIENCES                                            |
+---------------------------------------------------------------------------------------------------------+
|  Global Tier       | SUPER ADMIN          (Platform-Wide Multi-Tenant Orchestration & Health)          |
|  Tenant Admin Tier | ORGANIZATION ADMIN   (Tenant Operations, Security, Licensing & Policies)           |
|  Operational Tier  | HR MANAGER           (Workforce Directory, Attendance, Reviews, Document Vault)    |
|                    | RECRUITER            (ATS Pipelines, Interview Rubrics, AI Sourcing & Match)       |
|                    | PAYROLL & FINANCE    (Payroll Runs, Salary Structures, Tax, Comp Simulator)        |
|  Management Tier   | MANAGER / LEAD       (Team Approvals, 9-Box Grid, Shift Rostering, Tasks)          |
|  Employee Tier     | EMPLOYEE             (Self-Service Clock-In, Payslips, Leaves, Kudos, LMS Player)  |
|  Executive Tier    | EXECUTIVE / C-SUITE  (Workforce Analytics, Attrition Radar, Restructure Simulator) |
+---------------------------------------------------------------------------------------------------------+
```

---

## 1. Super Admin Experience

### 1.1 Persona & Operational Mandate
- **Identity:** Cloud Infrastructure Lead, Global SaaS Operations Director, or Platform Administrator.
- **Mandate:** Orchestrates cross-tenant health, provisions new client organizations, audits security logs, monitors Ollama/Qdrant vector infrastructure, and controls enterprise licensing flags.

### 1.2 Home Dashboard ("Platform Mission Control")
- **Top Metric Cards:**
  - Total Active Tenants (e.g. `48 Enterprise Tenants`)
  - Platform-Wide Monthly Active Users (e.g. `24,580 MAU`)
  - Vector Platform Health (Qdrant Cloud Cluster latency: `14ms`, Ollama local GPU utilization: `42%`)
  - Supabase Database Connection Pool Status (Active PgBouncer clients: `18 / 100`)
- **Primary Widgets:**
  - **Tenant Provisioning & Status Table:** Searchable list of all organizations with plan tier, license expiration, and quick action to `[Impersonate Tenant]` or `[Manage Features]`.
  - **Global Audit Activity Stream:** Live streaming ledger of administrative mutations, security alerts, and tenant policy changes.
  - **Infrastructure Health Map:** Status indicators for Express API Gateway, Supabase PostgreSQL, Qdrant Vector DB, and Ollama LLM Inference server.

### 1.3 Core Workflows & Daily Actions
1. **Provision New Tenant:** Click `[+ Provision Organization]` $\rightarrow$ specify company name, slug, domain, industry, owner email $\rightarrow$ generates organization and owner account with default settings.
2. **Modular License Management:** Toggle tenant feature flags (`PAYROLL`, `AI_WORKFORCE_INTELLIGENCE`, `RECRUITMENT`) to activate or deactivate modules on a per-tenant basis.
3. **Cross-Tenant Troubleshooting:** Seamlessly switch context into any tenant's workspace using the Organization Switcher with zero credential sharing.

### 1.4 AI Integration
- **Platform Diagnostic Copilot:** Inquires about API error anomalies, vector index health, and ingestion queue throughput.

### 1.5 Security & Boundary Enforcement
- Bypasses tenant isolation middleware (`req.user.roles.includes('SUPER_ADMIN')`).
- Every cross-tenant action is logged with mandatory `SUPER_ADMIN_IMPERSONATION` tags in the central audit ledger.

---

## 2. Organization Admin Experience

### 2.1 Persona & Operational Mandate
- **Identity:** Chief Information Officer (CIO), VP of IT Operations, or Designated Organization Owner.
- **Mandate:** Manages corporate identity, user invitations, custom RBAC roles, tenant-wide settings, third-party integrations, and compliance policies.

### 2.2 Home Dashboard ("Tenant Administration Center")
- **Top Metric Cards:**
  - Total Onboarded Employees (`1,240 Active`)
  - Assigned User Licenses (`1,240 / 1,500 Seats Used`)
  - Security Compliance Score (`98% MFA Enforced, 0 Open Breaches`)
  - Active Approval Workflows (`34 In-Flight Processes`)
- **Primary Widgets:**
  - **Quick User Invitation & Onboarding Card:** One-click invite modal by work email with role assignment.
  - **Role & Permission Coverage Matrix:** Overview of custom roles and user distribution.
  - **Compliance Expiry Alerts Widget:** 90/60/30-day compliance document expiration tracker.
  - **Feature Activation Toggles:** Self-service activation of available modules.

### 2.3 Core Workflows & Daily Actions
1. **User Lifecycle Management:** Invite new users, suspend terminated accounts, modify user role bindings.
2. **Role Customization:** Create custom roles (e.g., "Regional HR Lead", "Technical Interviewer") and selectively toggle permissions from the 127 available system permissions.
3. **Company Customization:** Upload corporate logo, set brand primary color theme, define default organization timezone and currency.

### 2.4 AI Integration
- **Admin Policy Copilot:** Quick inquiries regarding compliance standards, active permissions, and user access reviews.

---

## 3. HR Manager Experience

### 3.1 Persona & Operational Mandate
- **Identity:** VP of Human Resources, People Operations Lead, HR Business Partner (HRBP).
- **Mandate:** End-to-end workforce lifecycle management—employee onboarding, departmental structuring, attendance regularization, leave approvals, appraisal cycle reviews, and company policy governance.

### 3.2 Home Dashboard ("People Operations Workspace")
- **Top Metric Cards:**
  - Headcount Today (`1,240 Total`, `+14 Hired this Month`)
  - Attendance Coverage (`94.2% Present Today`, `38 on Leave`, `12 Unexplained Absences`)
  - Pending HR Approvals (`8 Leave Requests`, `3 Attendance Regularizations`)
  - Active Review Cycles (`Q4 Performance Appraisal: 64% Completed`)
- **Primary Widgets:**
  - **Pending Approvals Queue:** Quick-action cards for pending leaves, attendance disputes, and profile updates with instant `[Approve]` and `[Reject]` triggers.
  - **Who's Out Today:** Visual list of team members currently on leave or holiday.
  - **New Joiner Onboarding Tracker:** Checklist of candidates transitioning to active employee records.
  - **Department Headcount Breakdown:** Donut chart illustrating employee distribution across departments.

### 3.3 Core Workflows & Daily Actions
1. **Employee Onboarding:** Launch the multi-step onboarding wizard to register personal details, assign department, designation, shift, and salary structure.
2. **Attendance & Leave Governance:** Review attendance logs, resolve employee clock-in disputes via the regularization modal, and monitor department leave quotas.
3. **Performance Cycle Management:** Configure appraisal cycles, trigger batch review generation, monitor self and manager assessment completion rates.

### 3.4 AI Integration
- **HR Policy Copilot Drawer:** Interactive conversational assistant grounded in the company's verified handbook, leave policies, and employment regulations. Provides cited answers to employee inquiries in seconds.
- **Attrition Risk Radar:** AI flight-risk scoring identifying high-value employees exhibiting early resignation indicators with automated intervention suggestions.

---

## 4. Recruiter Experience

### 4.1 Persona & Operational Mandate
- **Identity:** Talent Acquisition Specialist, Senior Technical Recruiter, Recruitment Lead.
- **Mandate:** Source high-caliber talent, manage job postings across multiple channels, drive candidates through the ATS pipeline, schedule interview panels, synthesize scorecards, and roll out job offers.

### 4.2 Home Dashboard ("Talent Acquisition Command")
- **Top Metric Cards:**
  - Active Job Openings (`18 Published Positions`)
  - Active Candidate Pipeline (`248 In-Flight Candidates`)
  - Interviews Scheduled Today (`7 Rounds across 4 Panels`)
  - Time-to-Fill Average (`28.4 Days` vs `32 Day Target`)
- **Primary Widgets:**
  - **ATS Pipeline Velocity Board:** Visual stage funnel displaying candidates across `APPLIED`, `SCREENING`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, and `HIRED`.
  - **Today's Interview Schedule:** Chronological timeline of upcoming interviews with quick links to candidate resumes and interviewer scorecards.
  - **Pending Offer Approvals:** List of drafted offers currently awaiting Finance or Department Head sign-off.
  - **Recruiter Leaderboard:** Velocity rankings comparing recruiter hire volumes, offer acceptance rates, and candidate pipeline conversions.

### 4.3 Core Workflows & Daily Actions
1. **Pipeline Progression:** Drag-and-drop candidate cards across ATS stages on the visual Kanban board.
2. **Interview Coordination:** Schedule multi-panel interview rounds with calendar sync and automated evaluation scorecard dispatch.
3. **Offer Generation:** Create compensation-guarded job offer letters with automated approval routing.
4. **Hired Candidate Transition:** One-click conversion transforming hired candidates into active employee profiles.

### 4.4 AI Integration
- **Recruiter Copilot Assistant:**
  - **Resume-to-Job Matching:** Semantic vector comparison calculating skill match scores and highlighting candidate skill gaps.
  - **Head-to-Head Candidate Matrix:** Multi-candidate comparison grid evaluating experience, education, and proficiency.
  - **Interview Question Generator:** AI-drafted behavioral and technical question sets tailored specifically to the candidate's resume gaps.

---

## 5. Payroll & Finance Experience

### 5.1 Persona & Operational Mandate
- **Identity:** Payroll Specialist, Finance Manager, Corporate Controller.
- **Mandate:** Accurate compensation delivery, statutory tax compliance, expense reimbursement audits, loan recovery, and workforce financial forecasting.

### 5.2 Home Dashboard ("Workforce Finance Console")
- **Top Metric Cards:**
  - Monthly Payroll Spend (`$1.42M Projected Current Cycle`)
  - Active Cycle Status (`October Cycle: PROCESSING - 84% Synthesized`)
  - Pending Expense Claims (`$14,850 Across 22 Submissions`)
  - Outstanding Employee Loans (`$84,200 Across 14 Active Loans`)
- **Primary Widgets:**
  - **Payroll Run Execution Wizard:** Step-by-step processing console (Select Cycle $\rightarrow$ Dry-Run Preview $\rightarrow$ LWP/Attendance Anomalies $\rightarrow$ Lock & Disburse).
  - **Salary Increment Simulator:** Interactive modeling tool adjusting compensation budgets by department with live margin impact analysis.
  - **Pending Reimbursements Queue:** Expense claims with receipt image inspection and approval triggers.
  - **Department Cost Distribution:** Stacked bar chart comparing basic pay, overtime, bonuses, and statutory deductions across departments.

### 5.3 Core Workflows & Daily Actions
1. **Monthly Payroll Processing:** Execute dry-run previews, resolve loss-of-pay (LWP) attendance discrepancies, commit batch calculations, and lock the payroll period.
2. **Salary Structure Configuration:** Define grade formulas, taxability rules, and deduction caps.
3. **Compensation Benchmarking:** Compare internal compensation bands against industry percentiles.

### 5.4 AI Integration
- **Financial Scenario Copilot:** Simulates salary hike budgets, models gross margin impacts, and flags payroll calculation anomalies before disbursement.

---

## 6. Manager / Team Lead Experience

### 6.1 Persona & Operational Mandate
- **Identity:** Engineering Manager, Team Lead, Project Director.
- **Mandate:** Team delivery, project milestone execution, weekly timesheet approvals, leave approvals, 9-Box talent calibration, and performance reviews.

### 6.2 Home Dashboard ("Team Operations Hub")
- **Top Metric Cards:**
  - Direct Reports (`12 Team Members`)
  - Team Utilization Rate (`88.4% Billable Hours`)
  - Pending Team Requests (`4 Leave Requests`, `3 Timesheets`)
  - Project Health (`2 On-Track [GREEN]`, `1 At-Risk [AMBER]`)
- **Primary Widgets:**
  - **Unified Team Approval Inbox:** Consolidates direct report leave requests, weekly timesheets, and expense claims into one actionable queue.
  - **Team Attendance & Who's In:** Roster showing who is clocked in, working remotely, on leave, or out sick today.
  - **Project Task Kanban:** Visual status of active sprint tasks assigned to team members.
  - **Team 9-Box Talent Grid:** Visual quadrant mapping team members' performance vs. potential.

### 6.3 Core Workflows & Daily Actions
1. **Daily Operational Sign-Offs:** Review and approve or reject timesheet entries and leave requests.
2. **Performance Appraisals:** Submit manager evaluations (1.0–5.0 ratings and qualitative assessments) during active review cycles.
3. **Capacity & Resource Staffing:** Review team member bandwidth allocations and use the Skill Matching tool to identify project candidates.

### 6.4 AI Integration
- **Promotion & Talent Copilot:** Evaluates employee performance metrics, OKR achievements, and certifications to generate promotion readiness recommendations.

---

## 7. Employee Experience (Self-Service)

### 7.1 Persona & Operational Mandate
- **Identity:** Individual Contributor, Software Engineer, Designer, Operations Specialist.
- **Mandate:** Personal self-service—attendance clock-in/out, leave applications, payslip downloads, task management, peer recognition, and continuous learning.

### 7.2 Home Dashboard ("My Workplace")
- **Top Metric Cards:**
  - My Attendance Today (`Clocked In at 09:02 AM`, `4h 22m Worked`)
  - Available Leave Quotas (`14 Casual Days`, `8 Sick Days Remaining`)
  - Kudos Reward Points Balance (`1,450 Points Earned`)
  - In-Progress Learning Courses (`2 Active Modules`)
- **Primary Widgets:**
  - **Quick Clock-In/Clock-Out Card:** Large one-click punch button with today's live elapsed timer and weekly work hour progress bar.
  - **My Tasks & Kanban:** Personal task queue displaying assigned items sorted by priority and due date.
  - **Company Social Feed & Announcements:** Cultural updates, new joiner welcomes, peer shoutouts, and company news.
  - **Give Kudos Dialog:** Quick-access modal to send peer recognition awards with badges and points.
  - **Micro-Pulse Survey Widget:** Frictionless 1-question anonymous pulse rating prompt.

### 7.3 Core Workflows & Daily Actions
1. **Attendance Punch:** Clock in upon starting work, clock out at end of day, request regularization if forgotten.
2. **Leave Application:** Select leave type, choose date range, view remaining balance, submit for manager approval.
3. **Payslip Access:** View monthly payslip summary, explore deductions breakdown, download official PDF payslip.
4. **Learning & Upskilling:** Launch interactive course player in the LMS, complete lessons, and collect certified credentials.

### 7.4 AI Integration
- **Personal HR Copilot:** Instant answers to company policy questions, healthcare benefits, holiday schedules, and leave entitlements with grounded handbook citations.

---

## 8. Executive / C-Suite Experience

### 8.1 Persona & Operational Mandate
- **Identity:** Chief Executive Officer (CEO), Chief Operating Officer (COO), Chief People Officer (CPO).
- **Mandate:** Enterprise strategy, workforce health, talent retention, organizational productivity, executive decision modeling, and restructuring simulations.

### 8.2 Home Dashboard ("Executive Decision Cockpit")
- **Top Metric Cards:**
  - Total Enterprise Headcount (`1,240 Worldwide`, `+8.2% YoY`)
  - Monthly Total Payroll Spend (`$1.42M`, `96.4% Budget Variance`)
  - Workforce Billable Utilization (`84.2% Org Average`)
  - Enterprise Retention Risk (`4.2% High Flight Risk Headcount`)
- **Primary Widgets:**
  - **Executive Workforce Health Radar:** High-level dashboard synthesizing productivity, sentiment, attrition risk, and hiring velocity.
  - **Strategic Succession Pipeline:** Critical role bench depth analysis displaying successor readiness (`READY_NOW`, `READY_1_YEAR`).
  - **eNPS & Employee Sentiment Trend:** 12-month sentiment trajectory showing employee satisfaction and organizational engagement index.
  - **Restructuring & Scenario Simulator:** Interactive tool modeling organizational division resizing, cost impacts, and capacity realignments.

### 8.3 Core Workflows & Daily Actions
1. **Workforce Strategy Review:** Evaluate departmental headcount growth vs. revenue generation.
2. **Succession Planning:** Review critical leadership vacancy risks and inspect top high-potential talent cohorts.
3. **Executive AI Inquiries:** Query strategic workforce questions and generate synthesized board-ready executive summaries.

### 8.4 AI Integration
- **Executive Workforce Copilot:** Strategic AI advisor capable of:
  - Answering high-level queries (e.g., *"What is our projected engineering attrition risk over the next 6 months?"*).
  - Simulating organizational restructuring scenarios.
  - Synthesizing department performance and highlighting retention risk drivers.

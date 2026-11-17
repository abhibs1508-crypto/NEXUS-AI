# NEXUS AI — Enterprise Frontend Sprint Roadmap

**Document Version:** `1.0.0`  
**Classification:** Product Delivery & Engineering Implementation Roadmap  
**Target Architecture:** Next.js 14+ (App Router) / React 19 + TypeScript + Tailwind CSS + shadcn/ui  
**Backend Reference:** NEXUS AI `v12.1.0` (Sprints 1–12 Completed)  
**Status:** Approved Master Roadmap  

---

## Roadmap Overview & Phased Milestones

The NEXUS AI Frontend implementation is structured across **13 focused Sprints** designed to mirror, consume, and surface the certified capabilities of the 12 backend sprints. Each sprint delivers production-ready, accessible, strictly typed, and end-to-end verified UI features.

```
+-----------------------------------------------------------------------------------------------------------------------+
|                                         NEXUS AI FRONTEND DELIVERY TIMELINE                                           |
+-----------------------------------------------------------------------------------------------------------------------+
| Phase 1: Foundations & Core Identity   | Sprint 0 (Audit) | Sprint 1 (Shell & Auth) | Sprint 2 (HRMS Core Directory)  |
| Phase 2: Operations & Workforce Finance| Sprint 3 (Time & Leaves) | Sprint 4 (Payroll & Comp) | Sprint 5 (Performance)|
| Phase 3: Delivery, Talent & Learning   | Sprint 6 (Projects & Capacity) | Sprint 7 (Recruitment ATS) | Sprint 8 (LMS) |
| Phase 4: Governance & Experience       | Sprint 9 (Enterprise DMS) | Sprint 10 (Workflows) | Sprint 11 (EXP & Social) |
| Phase 5: Intelligence & Certification  | Sprint 12 (AI Copilots & Vector Platform) | Sprint 13 (E2E Hardening & Launch)|
+-----------------------------------------------------------------------------------------------------------------------+
```

---

## Sprint 0 — Architecture Audit, Discovery & Technology Blueprint (Current)

- **Sprint Goal:** Establish complete frontend discovery, backend API inventory, multi-tenant isolation rules, state management paradigms, design system tokens, and delivery roadmap.
- **Key Deliverables:**
  - `01-frontend-architecture-assessment.md` (System inventory, stack selection, tech risks)
  - `02-module-api-mapping.md` (142 endpoint contract mappings, Zod schemas, HTTP status codes)
  - `03-frontend-sprint-roadmap.md` (Sprint 0 through 13 execution schedule)
  - `05-navigation-architecture.md` (Sidebar, header, org switcher, command palette, notification center)
  - `06-role-based-experience.md` (Personas, custom workspaces for 8 enterprise roles)
- **Status:** **COMPLETED** (Sprint 0 Discovery Certified).

---

## Sprint 1 — Application Shell, Design System, Authentication & RBAC Engine

- **Sprint Goal:** Initialize frontend repository, install design system foundations, build authentication flows, implement JWT token rotation mutex, and deploy the multi-tenant shell.
- **Target Backend APIs:** `/api/v1/auth/*`, `/api/v1/organizations/*`, `/api/v1/users/*`, `/api/v1/roles/*`, `/api/v1/features`, `/api/v1/settings`.
- **Target Personas:** All Roles, Platform Super Admin, Organization Admin.
- **Epic Breakdown:**
  1. **Core Setup:** Next.js 14 App Router, TypeScript strict mode, Tailwind CSS configuration with enterprise color variables, Radix UI primitives, Lucide icons, Vitest & Playwright harnesses.
  2. **Auth Flows:** Login page, Organization Registration wizard, Forgot Password, Reset Password with token validation, Invitation acceptance screen.
  3. **Auth Engine:** `useAuthStore` (Zustand), Axios API client with automatic token refresh mutex queue, session timeout warnings, and cookie synchronization.
  4. **RBAC Directives:** `<Can I="permission" a="entity">` wrapper component, `usePermission()` hook, declarative route guards preventing unauthorized navigation.
  5. **Application Shell:** Primary sidebar with collapsible state, Top header with User Avatar menu, Tenant switcher, and Breadcrumb generator.
- **Definition of Done (DoD):**
  - Zero TypeScript compile errors (`tsc --noEmit`).
  - Automated authentication tests passing (login, token refresh on 401, logout, invite acceptance).
  - RBAC engine masks unauthorized sidebar items dynamically based on user JWT permissions.

---

## Sprint 2 — HRMS Core Foundation: Directory, Org Hierarchy & Documents

- **Sprint Goal:** Build the central workforce directory, employee profiles, interactive organizational charts, and department/team management views.
- **Target Backend APIs:** `/api/v1/employees/*`, `/api/v1/departments/*`, `/api/v1/teams/*`, `/api/v1/designations/*`.
- **Target Personas:** HR Manager, Organization Admin, Line Manager, Employee.
- **Epic Breakdown:**
  1. **Employee Directory:** TanStack Table v8 with server-side pagination, search by name/email/EMP code, department filters, status badges (`ACTIVE`, `SUSPENDED`).
  2. **Employee Profile View:** Tabbed workspace (Overview, Personal Info, Job Details, Skills Matrix, Document Vault, Asset Allocations).
  3. **Interactive Org Chart:** Visual tree graph rendering reporting hierarchies using recursive tree layout, zoom/pan controls, and click-to-profile navigation.
  4. **Employee Onboarding Wizard:** Multi-step wizard (Basic info $\rightarrow$ Department & Designation $\rightarrow$ Shift assignment $\rightarrow$ Salary structure link) with Zod validation.
  5. **Department & Team Management:** CRUD interfaces for departments, parent-department linkages, and team lead assignments.
- **Definition of Done (DoD):**
  - Employee list loads 500+ records with 60 FPS virtualization.
  - Org chart accurately renders multi-tier reporting relationships up to 10 levels deep.
  - Form validation matches backend Zod schemas with instant field-level feedback.

---

## Sprint 3 — Time & Attendance, Shifts, Holidays & Leave Management

- **Sprint Goal:** Deliver attendance tracking, quick clock-in/out widgets, shift scheduling, holiday calendars, and the manager leave approval inbox.
- **Target Backend APIs:** `/api/v1/attendance/*`, `/api/v1/leaves/*`, `/api/v1/shifts/*`, `/api/v1/holidays/*`.
- **Target Personas:** Employee, Line Manager, HR Manager.
- **Epic Breakdown:**
  1. **Quick Clock-In/Out Widget:** Header/Dashboard card displaying live digital clock, current status (`PUNCHED_IN` / `PUNCHED_OUT`), today's worked hours, and punch action buttons.
  2. **Attendance Heatmap & Timesheets:** Monthly calendar view displaying daily status (`PRESENT`, `LATE`, `HALF_DAY`, `ABSENT`, `ON_LEAVE`, `WEEK_OFF`) with color-coded chips.
  3. **Attendance Regularization:** Dialog for employees to request punch adjustments with reason; Manager regularization approval inbox.
  4. **Leave Balances & Request Flow:** Annual balance progress rings (Casual, Sick, Earned); Multi-day leave application modal with weekend/holiday exclusion calculator.
  5. **Manager Leave Inbox:** Pending requests list with employee balance preview, quick Approve/Reject buttons with mandatory rejection reason dialog.
  6. **Holiday & Shift Calendars:** Annual organization holiday list and shift roster table.
- **Definition of Done (DoD):**
  - Punch action responds in $< 300\text{ms}$ with optimistic status update.
  - Leave calculations correctly detect zero balances and disable the submit action with tooltip warnings.

---

## Sprint 4 — Payroll Engine, Payslips, Compensation Simulator & Expenses

- **Sprint Goal:** Surface the workforce finance engine, dry-run payroll preview, payslip download portal, what-if salary increment simulator, and expense claims.
- **Target Backend APIs:** `/api/v1/payroll/*`, `/api/v1/payslips/*`, `/api/v1/salary-structures/*`, `/api/v1/compensation/*`, `/api/v1/reimbursements/*`, `/api/v1/loans/*`.
- **Target Personas:** Finance Manager / Payroll Officer, HR Manager, Employee.
- **Epic Breakdown:**
  1. **Payroll Processing Workspace:** Multi-step wizard (Select Cycle $\rightarrow$ Dry-Run Preview Table $\rightarrow$ Attendance/LWP Anomalies $\rightarrow$ Disburse & Lock).
  2. **Salary Structure Builder:** Drag-and-drop salary components (Basic, HRA, Allowances, PF, Tax) with formula preview and deduction capping indicators.
  3. **Employee Payslip Vault:** Personal payslip portal with interactive breakdowns (Earnings vs Deductions) and PDF export formatting with net salary spelled in words.
  4. **Compensation Analytics & Simulator:** Interactive what-if budget simulator (sliders adjusting percentage hikes by department, real-time total payroll spend projection).
  5. **Reimbursements & Claims:** Employee receipt upload, claim tracking, and manager approval queues with payroll cycle payout linking.
  6. **Employee Loans Ledger:** Loan disbursement tracking, monthly EMI schedules, and active balance countdown.
- **Definition of Done (DoD):**
  - Payroll preview displays detailed employee-by-employee calculations without page freezing.
  - Payslip viewer displays exact numbers verified against backend calculation tests.

---

## Sprint 5 — Performance Management, OKRs, KPIs & 9-Box Talent Matrix

- **Sprint Goal:** Build appraisal cycles, objective key result tracking, 360-degree feedback reviews, and the interactive 9-Box talent intelligence grid.
- **Target Backend APIs:** `/api/v1/goals/*`, `/api/v1/okrs/*`, `/api/v1/kpis/*`, `/api/v1/reviews/*`, `/api/v1/feedback/*`, `/api/v1/talent/*`, `/api/v1/performance/*`.
- **Target Personas:** HR Manager, Line Manager, Employee, Executive.
- **Epic Breakdown:**
  1. **OKR & Goal Tracking:** Hierarchical tree view connecting corporate objectives to department key results and individual goals with progress percentage bars.
  2. **Appraisal Review Center:** Structured forms for Employee Self-Assessments and Manager Evaluations with 1.0–5.0 star/numeric ratings and qualitative feedback fields.
  3. **360 Peer Feedback:** Feedback request generator, anonymous rating submissions, and masked peer review summaries.
  4. **Interactive 9-Box Matrix:** $3 \times 3$ grid (Performance vs Potential) plotting team members into quadrants (`FUTURE_LEADER`, `CORE_PERFORMER`, `AT_RISK_TALENT`) with drag-and-drop calibration.
  5. **Composite Talent Radar:** Radar chart plotting the 6 weighted performance dimensions (Goals 25%, KPIs 25%, Mgr 25%, Attendance 10%, Peer 10%, Self 5%).
- **Definition of Done (DoD):**
  - 9-Box Matrix allows smooth filtering by department and job level.
  - Review cycle submissions save draft progress in localStorage to prevent data loss.

---

## Sprint 6 — Workforce Management, Projects, Tasks/Kanban & Capacity Planning

- **Sprint Goal:** Deploy the project delivery operating system, status-grouped Kanban boards, anti-fraud weekly timesheets, and capacity/bench planning analytics.
- **Target Backend APIs:** `/api/v1/projects/*`, `/api/v1/tasks/*`, `/api/v1/timesheets/*`, `/api/v1/resources/*`, `/api/v1/utilization/*`, `/api/v1/project-finance/*`, `/api/v1/workforce-planning/*`.
- **Target Personas:** Project Manager, Line Manager, Employee, Executive.
- **Epic Breakdown:**
  1. **Project Portfolio:** Grid view displaying project status, delivery milestone burn-down charts, and dynamic health badges (`GREEN`, `AMBER`, `RED`).
  2. **Task Kanban Board:** Drag-and-drop columns (`BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`) with task priority chips, assignee avatars, and comment threads.
  3. **Weekly Timesheet Grid:** Interactive matrix for logging daily billable/non-billable hours against project tasks with auto-calculation of weekly totals.
  4. **Bench & Capacity Dashboard:** Visualization of active staff allocations ($\le 100\%$), bench cost accumulation, and capacity availability status.
  5. **Skill Matching Tool:** Multi-criteria staffing selector filtering by required skills, proficiency levels, and current bandwidth.
  6. **Project Financial Health:** Planned vs actual expenditure graphs, burn rate forecasts, and gross margin analytics.
- **Definition of Done (DoD):**
  - Kanban drag-and-drop provides smooth 60 FPS feedback using `@hello-pangea/dnd` or `@dnd-kit`.
  - Timesheet submission validates total hours $\le 24\text{h}$ per day before network dispatch.

---

## Sprint 7 — Recruitment & Talent Acquisition: ATS Pipeline, Interviews & Offers

- **Sprint Goal:** Implement the end-to-end recruitment suite, visual candidate pipeline Kanban, interview scheduler, scorecard evaluations, and job offer workflows.
- **Target Backend APIs:** `/api/v1/requisitions/*`, `/api/v1/job-postings/*`, `/api/v1/candidates/*`, `/api/v1/applications/*`, `/api/v1/assessments/*`, `/api/v1/interviews/*`, `/api/v1/offers/*`, `/api/v1/recruiters/*`.
- **Target Personas:** Recruiter, Hiring Manager, Interview Panelist, HR Manager.
- **Epic Breakdown:**
  1. **Job Requisitions & Postings:** Requisition headcount approval requests, job posting editor with multi-channel distribution toggles (`CAREERS_PAGE`, `LINKEDIN`).
  2. **ATS Pipeline Kanban:** Multi-stage candidate pipeline (`APPLIED`, `SCREENING`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, `HIRED`) with candidate cards, quick tags, and resume previews.
  3. **Candidate Detail & Timeline:** Chronological activity stream tracking emails, call notes, assessment results, and interview feedback.
  4. **Interview Scheduler & Rubric Scorecards:** Panel interview booking modal, calendar sync, and structured evaluation rubrics with consensus recommendations.
  5. **Job Offer Wizard:** Offer letter generator enforcing requisition budget bands, multi-tier approval routing, and electronic offer dispatch.
  6. **Candidate to Employee Conversion:** One-click conversion modal transforming hired candidates into employee profiles and triggering onboarding workflows.
- **Definition of Done (DoD):**
  - Dragging candidates across ATS stages triggers required confirmation modals (e.g. Schedule Interview or Send Rejection).
  - Compensation guard blocks offer creation if salary exceeds requisition ceiling.

---

## Sprint 8 — LMS, Video Course Player, Certifications & Leadership Cohorts

- **Sprint Goal:** Build the learning management platform, interactive course player, quiz assessments, credential badges, and leadership development tracking.
- **Target Backend APIs:** `/api/v1/courses/*`, `/api/v1/enrollments/*`, `/api/v1/learning-paths/*`, `/api/v1/certifications/*`, `/api/v1/training-events/*`, `/api/v1/skills-intelligence/*`, `/api/v1/leadership-development/*`.
- **Target Personas:** Employee, Instructor, HR Manager, Executive.
- **Epic Breakdown:**
  1. **Course Catalog & Player:** Searchable course library; Video, document, and quiz content player with auto-saving lesson progress.
  2. **Learning Paths & Career Tracks:** Visual roadmap showing prerequisite courses, sequential certifications, and milestones for career advancement.
  3. **Certificate Vault:** Personal gallery of earned certificates with verification QR codes and cryptographic SHA-256 validation IDs.
  4. **Training Event Calendar:** Workshop registration interface for Instructor-Led Training (ILT) and Virtual sessions with capacity counters.
  5. **Skills Gap Radar:** Interactive spider chart comparing employee current competencies against benchmark role expectations.
  6. **Leadership Development Cohorts:** Executive cohort tracking, 5-dimension competency evaluation, and succession candidate ranking.
- **Definition of Done (DoD):**
  - Course player seamlessly syncs progress to backend on video timestamp updates.
  - Certificate download renders a clean, printable vector PDF certificate.

---

## Sprint 9 — Enterprise DMS: Document Explorer, Digital Signatures & Retention

- **Sprint Goal:** Deliver the central document repository, nested folders, version rollback timeline, cryptographic digital signing, and retention compliance tracking.
- **Target Backend APIs:** `/api/v1/documents/*`.
- **Target Personas:** HR Manager, Organization Admin, Employee, Legal/Compliance Officer.
- **Epic Breakdown:**
  1. **Document Explorer:** Google Drive-style file browser with folder navigation, drag-and-drop file upload, file type icons, and metadata tags.
  2. **Version Control Timeline:** Side-drawer showing document revision history (1.0, 1.1, 2.0), author identity, checksums, and rollback action.
  3. **Digital Signature Modal:** Cryptographic signing pad (drawn or typed signature), agreement checkbox, and SHA-256 certificate generation.
  4. **Multi-Step Approval Workflows:** Sequential document sign-off chains with reviewer comments and consensus status.
  5. **Compliance & Retention Tracker:** Expiry alerts dashboard (90, 60, 30-day countdowns) and Legal Hold management to prevent document purging.
- **Definition of Done (DoD):**
  - File upload handles drag-and-drop up to 25MB with client-side mime-type verification.
  - Digital signature dialog generates tamper-proof SHA-256 certificate metadata.

---

## Sprint 10 — Workflow Engine: Visual Process Builder & Unified Approval Center

- **Sprint Goal:** Create the workflow blueprint canvas, live execution monitor, unified approval inbox, and delegation manager.
- **Target Backend APIs:** `/api/v1/workflows/*`, `/api/v1/workflow-*`.
- **Target Personas:** Organization Admin, Department Head, Line Manager, Employee.
- **Epic Breakdown:**
  1. **Unified Approval Inbox:** Universal queue consolidating leave requests, timesheets, expense claims, job offers, and document sign-offs into a single actionable inbox.
  2. **Visual Workflow Canvas:** Node-based workflow builder (Trigger $\rightarrow$ Condition $\rightarrow$ Approval Step $\rightarrow$ Escalation $\rightarrow$ Action).
  3. **Live Instance Monitor:** Real-time visual timeline showing currently active step, completed approvals, and SLA timer.
  4. **Approval Delegation Modal:** Out-of-office delegation scheduler assigning temporary sign-off authority to a designated peer.
  5. **SLA & Escalation Tracker:** Monitor displaying warning indicators for tasks approaching SLA breach thresholds.
- **Definition of Done (DoD):**
  - Approval decisions execute within 200ms with instant optimistic removal from the inbox.
  - Workflow builder validates node connections and detects orphaned steps prior to saving.

---

## Sprint 11 — Employee Experience Platform (EXP): Kudos, Feed & Pulse Surveys

- **Sprint Goal:** Deliver company announcements, cultural social feed, peer recognition kudos ledger, rewards store, and anonymous pulse survey widgets.
- **Target Backend APIs:** `/api/v1/announcements/*`, `/api/v1/feed/*`, `/api/v1/recognition/*`, `/api/v1/rewards/*`, `/api/v1/pulse-surveys/*`, `/api/v1/communities/*`, `/api/v1/sentiment/*`.
- **Target Personas:** Employee, HR Manager, Executive.
- **Epic Breakdown:**
  1. **Corporate Announcements:** Top-banner alerts and visual carousel for high-priority organizational news.
  2. **Company Culture Feed:** Social stream featuring new joiner welcomes, work anniversaries, company events, comments, and emoji reactions.
  3. **Peer Recognition & Kudos:** "Give Kudos" modal with badge selector, personalized note, and reward point allocations; Live recognition feed.
  4. **Rewards & Merch Store:** Catalog of company swag, gift cards, and experiences redeemable using earned kudos points.
  5. **Pulse Survey Micro-Widget:** Quick, frictionless 1-question pulse prompt embedded in dashboard (e.g. "How supported do you feel this week? 1-5").
  6. **Sentiment Analytics Dashboard:** Executive eNPS scores, mood trend graphs, and anonymized theme clusters.
- **Definition of Done (DoD):**
  - Social interactions (reactions, kudos points) animate with celebratory micro-interactions.
  - Pulse survey submissions guarantee complete client-side anonymity.

---

## Sprint 12 — AI Workforce Intelligence Suite & RAG Grounded Copilots

- **Sprint Goal:** Deploy the comprehensive AI Intelligence layer: Global Semantic Command Bar, HR Copilot, Recruiter Copilot, Promotion Intelligence, Attrition Risk, and Executive Decision Copilot.
- **Target Backend APIs:** `/api/v1/ai/*`, `/api/v1/ai/hr-copilot/*`, `/api/v1/ai/recruiter-copilot/*`, `/api/v1/ai/promotion-intelligence/*`, `/api/v1/ai/attrition-intelligence/*`, `/api/v1/ai/executive-copilot/*`.
- **Target Personas:** Employee, Recruiter, HR Manager, Executive.
- **Epic Breakdown:**
  1. **Global Semantic Search (`Cmd + K`):** Vector-powered instant command palette searching across policies, employees, documents, and system actions.
  2. **HR Copilot Chat Drawer:** Floating/dockable chat interface answering employee handbook questions with grounded citation cards linking to source documents.
  3. **Recruiter Copilot Assistant:** Candidate resume match breakdown, head-to-head candidate comparison matrix, and AI-generated interview question sets.
  4. **Promotion Readiness Drawer:** AI assessment evaluating candidate performance scores, tenure, leadership metrics, and 9-box positioning.
  5. **Attrition Prediction Radar:** Flight risk risk scores, key retention drivers (salary comp-ratio, overtime, sentiment), and automated retention intervention recommendations.
  6. **Executive Workforce Copilot:** C-Suite strategic advisor answering high-level workforce inquiries, modeling organizational restructurings, and drafting board summaries.
  7. **AI Feedback & Citation Viewer:** Thumbs-up/down message feedback buttons and slide-out excerpt drawer displaying exact Qdrant source text chunks and similarity scores.
- **Definition of Done (DoD):**
  - AI responses stream smoothly with typewriter animation and clear citation references.
  - Offline fallback gracefully explains when local Ollama/Qdrant is initializing.

---

## Sprint 13 — Enterprise Hardening, Cross-Browser Certification, Accessibility & Launch

- **Sprint Goal:** Perform end-to-end security audits, WCAG 2.1 AA accessibility remediation, bundle optimization, cross-browser verification, and production release.
- **Scope:** Complete Application Surface.
- **Epic Breakdown:**
  1. **Accessibility (a11y) Certification:** Full keyboard navigation (`Tab` index audit), ARIA attributes, screen reader compatibility (NVDA / VoiceOver), color contrast checks.
  2. **Performance & Bundle Optimization:** Dynamic code splitting, image optimization (Next.js Image), font subsetting, bundle size audit (initial JS payload $< 150\text{KB}$ gzipped).
  3. **End-to-End Test Automation:** Playwright test suites covering critical user journeys (Auth $\rightarrow$ Onboard Employee $\rightarrow$ Clock-in $\rightarrow$ Run Payroll $\rightarrow$ Approve Leave $\rightarrow$ Copilot Chat).
  4. **Cross-Browser & Responsive Audit:** Chrome, Firefox, Safari, Edge; Responsive verification across Desktop (1920px), Laptop (1366px), Tablet (768px), and Mobile (375px).
  5. **Production Release Deployment:** Docker containerization, CDN edge caching configuration, automated CI/CD pipeline deployment.
- **Definition of Done (DoD):**
  - Lighthouse scores $\ge 90$ across Performance, Accessibility, Best Practices, and SEO.
  - Zero critical/high vulnerability findings in security scan.
  - Final sign-off from Platform Super Admin and Executive stakeholders.

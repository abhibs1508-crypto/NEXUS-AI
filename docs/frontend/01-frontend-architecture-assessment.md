# NEXUS AI — Sprint 0: Frontend Architecture Assessment & System Audit

**Document Version:** `1.0.0`  
**System Target:** NEXUS AI Enterprise Workforce Operating System  
**Backend Reference Version:** `v12.1.0`  
**Date:** November 2026  
**Status:** Certified Architecture Assessment  

---

## Executive Summary

This architecture assessment establishes the foundation for the **NEXUS AI Enterprise Frontend Client**. The backend of NEXUS AI is a production-certified, modular monolith operating at **v12.1.0**, featuring 792 TypeScript source files, 48 Prisma relational models, 24 enterprise enums, 142 REST API endpoints, 16 tenant feature flags, 127 RBAC permissions across 9 system roles, and a dual-engine AI platform (Ollama local LLM + Qdrant Cloud Vector Database).

Currently, the repository contains **zero frontend code** (a complete greenfield state). This document audits the existing backend contracts, authentication mechanisms, tenant isolation policies, RBAC matrices, and AI platform requirements to define a frontend architecture, design system, state management strategy, and navigation framework.

---

## 1. Technology Stack Analysis

### 1.1 Existing Repository Audit
- **Frontend Status:** Greenfield. No existing frontend framework, component library, build configuration, or client-side packages exist in the root directory.
- **Backend Stack:** Node.js `v24.13.0`, Express `v4.21.1`, TypeScript `v5.6.3`, Prisma ORM `v5.22.0`, PostgreSQL `15.8` (hosted on Supabase Cloud with PgBouncer connection pooling), Qdrant Cloud Client `v1.20.0`, Winston logger `v3.15.0`, Zod `v3.23.8`.
- **API Protocol:** RESTful HTTP JSON APIs versioned under `/api/v1` with strict request tracking (`X-Request-Id`) and uniform response envelopes.

### 1.2 Recommended Frontend Production Stack

To achieve enterprise ergonomics, sub-second route transitions, role-aware rendering, and native streaming for AI copilots, the following production stack is specified:

```
+-----------------------------------------------------------------------------------------+
|                                RECOMMENDED FRONTEND STACK                               |
+-----------------------------------------------------------------------------------------+
| Framework / Engine     | Next.js 14+ / React 19 (App Router, Server Components + SSR)     |
| Language               | TypeScript 5.6+ (Strict Type Checking, No Implicit Any)        |
| Styling & Theme        | Tailwind CSS v3.4+ + CSS Variables for Multi-Tenant White-Label |
| Component Primitives   | Radix UI Primitives + shadcn/ui Component Architecture         |
| Iconography            | Lucide React (Enterprise System Icons)                          |
| Server State & Caching | TanStack Query v5 (React Query with Garbage Collection & Cache) |
| Client State & Session | Zustand v4 (Lightweight, Modular Stores, LocalStorage Sync)    |
| Form Management        | React Hook Form + @hookform/resolvers/zod (Zero-overhead forms) |
| Schema Validation      | Zod v3.23+ (Client schemas mirrored directly from backend DTOs) |
| Data Visualization     | Recharts v2.13+ & Tremor (Analytics, 9-Box, Comp Simulator)     |
| Tables & Virtualization| TanStack Table v8 + TanStack Virtual (60 FPS massive data sets) |
| HTTP & API Client      | Axios with Automatic JWT Token Refresh Queue & Interceptors     |
| Testing Framework      | Vitest + React Testing Library + Playwright E2E                 |
+-----------------------------------------------------------------------------------------+
```

---

## 2. Existing Backend Architecture Audit

NEXUS AI backend strictly enforces a **5-Tier Enterprise Architecture**:

```
+-----------------------------------------------------------------------------------------+
|                                5-TIER BACKEND ARCHITECTURE                              |
+-----------------------------------------------------------------------------------------+
| 1. Route Layer         | Express Routers mapping endpoints to middlewares & controllers  |
| 2. Middleware Tier     | Helmet, CORS, RateLimiter, Tracking, Auth, RBAC, FeatureFlags   |
| 3. Controller Layer    | HTTP request unwrapping, DTO extraction, envelope formatting   |
| 4. Service Layer       | Core business logic, transactional orchestrations, algorithms   |
| 5. Repository Layer    | Prisma Client ORM queries. ZERO SQL/Prisma calls outside repos  |
+-----------------------------------------------------------------------------------------+
```

### Module Scope Across Sprints 1 to 12:
- **Sprint 1 & 1.5:** Auth, Organizations (Tenants), Users, Roles, Audit Logs, Settings, Feature Flags.
- **Sprint 2:** HRMS Foundation (Departments, Teams, Designations, Employees, Skills, Documents).
- **Sprint 3:** Time & Attendance, Shifts, Holidays, Leave Management.
- **Sprint 4:** Payroll Engine, Salary Structures, Payslips, Reimbursements, Loans, Comp Simulator.
- **Sprint 5:** Performance, OKRs, KPIs, 360 Feedback, Appraisals, 9-Box Matrix, Promotions.
- **Sprint 6:** Workforce Management, Clients, Projects, Tasks/Kanban, Timesheets, Capacity, Utilization.
- **Sprint 7:** Recruitment & ATS, Job Requisitions, Postings, Candidate Pipeline, Interviews, Offers.
- **Sprint 8:** LMS, Courses, Progress, Certifications, Training Events, Leadership Development.
- **Sprint 9:** Enterprise DMS, Categorization, Cryptographic Signatures, Retention, Versioning.
- **Sprint 10:** Workflow Engine, Workflow Instances, Approvals, SLA Rules, Escalation Engine.
- **Sprint 11:** Employee Experience Platform (EXP), Announcements, Kudos/Points, Surveys, Communities.
- **Sprint 12:** AI Platform, Ingestion, Qdrant Vector DB, Ollama LLM, HR/Recruiter/Exec Copilots.

---

## 3. Authentication Architecture

### 3.1 Token Mechanism & Rotation
- **Dual-Token System:** Short-lived JWT Access Token (`15m` expiry) and long-lived Refresh Token (`7d` expiry).
- **Token Family Rotation:** Refresh tokens are bound to a cryptographically secure `tokenFamily` UUID and stored as SHA-256 hashes in `user_sessions`.
- **Theft Detection & Invalidation:** If an expired or already-used refresh token is presented, the backend identifies token reuse, flags `REFRESH_TOKEN_REUSED`, and instantly revokes the entire `tokenFamily`, terminating all active sessions for that device family.
- **Payload Structure (`AccessTokenPayload`):**
  ```typescript
  interface AccessTokenPayload {
    sub: string;             // User UUID
    orgId: string;           // Organization / Tenant UUID
    email: string;           // User Work Email
    sessionId: string;       // UserSession UUID
    roles: string[];         // System & Custom Roles (e.g. ['ADMIN', 'HR_MANAGER'])
    permissions: string[];   // Granular Permissions (e.g. ['employee.create', 'payroll.read'])
    type: 'access';
    iat: number;
    exp: number;
  }
  ```

### 3.2 Frontend Auth Lifecycle & Interceptor Strategy
1. **Initial Authentication:** User submits credentials to `POST /api/v1/auth/login`. Response returns `{ accessToken, refreshToken, user: { id, email, roles, permissions, organization } }`.
2. **In-Memory Token Storage:** Store `accessToken` exclusively in memory (Zustand Auth Store) to protect against XSS. Store `refreshToken` in an `HttpOnly`, `SameSite=Strict`, `Secure` cookie or hardened browser secure storage.
3. **Silent Token Refresh Queue:** Axios client implements an interceptor for `401 Unauthorized`. A mutex/queue prevents multiple concurrent API requests from triggering simultaneous refresh calls. Failed refresh immediately transitions the app to `/login` with an `expired_session` banner.
4. **Active Session Heartbeat:** Periodic background refresh 60 seconds before access token expiry to maintain seamless user sessions without request interruption.

---

## 4. Authorization & RBAC Architecture

### 4.1 RBAC Model
The platform operates a normalized Many-to-Many RBAC schema:
`User` $\leftrightarrow$ `UserRole` $\leftrightarrow$ `Role` $\leftrightarrow$ `RolePermission` $\leftrightarrow$ `Permission`.

### 4.2 Predefined System Roles
1. **`SUPER_ADMIN`:** Global platform superuser. Unrestricted access across all tenants and routes. Bypasses tenant isolation and permission checks.
2. **`ORGANIZATION_OWNER`:** Primary tenant administrator. Full read/write over all organizational modules, subscription settings, and billing.
3. **`ADMIN`:** Organization Administrator. Manages users, roles, organizational hierarchies, policies, and integrations.
4. **`HR_MANAGER`:** Core workforce operations administrator. Manages employee profiles, leaves, attendance, performance cycles, and policies.
5. **`FINANCE_MANAGER`:** Financial controller. Manages salary components, payroll execution, payslips, loans, and compensations.
6. **`PROJECT_MANAGER`:** Workforce delivery manager. Manages projects, tasks, resource allocations, and timesheets.
7. **`RECRUITER`:** Talent acquisition specialist. Manages job requisitions, candidate sourcing, ATS pipelines, interview scheduling, and offer flows.
8. **`INSTRUCTOR`:** Learning manager. Authors courses, manages training events, issues certifications.
9. **`EMPLOYEE`:** Standard end-user self-service portal. Personal profile, punch-in/out, leave requests, timesheets, peer feedback, kudos, and course participation.

### 4.3 Permission Nomenclature
Permissions are standardized as `[domain].[action]` (e.g., `employee.create`, `payroll.process`, `workflow.approve`, `ai.search`, `ai.copilot.chat`). The system contains **127+ discrete permissions**.

### 4.4 Frontend Authorization Directives
- **Component Level Guards:** `<Can I="employee.create"> <Button>New Employee</Button> </Can>`.
- **Route Level Guards:** Higher-Order Components (HOC) or Next.js Middleware checking `user.permissions.includes(requiredPermission)`.
- **UI State Masking:** Rather than rendering disabled buttons that frustrate users, unauthorized actions are completely hidden, while read-only views are gracefully displayed if read permissions exist.

---

## 5. Tenant Isolation Strategy

### 5.1 Backend Boundary Enforcement
- All 48 Prisma models contain an indexed `organizationId` foreign key.
- The `enforceTenantIsolation` middleware checks incoming request parameters (`:organizationId`) and headers (`X-Organization-Id`) against the verified `req.user.organizationId`. Any mismatch results in `403 TENANT_ACCESS_DENIED`.
- Database repositories append `where: { organizationId: user.organizationId }` to every query without exception.

### 5.2 Frontend Tenant Multi-Tenancy Architecture
- **Subdomain / Path Scoping:** Support `/app/:orgSlug/*` or `tenant.nexusai.com` tenant-aware routing.
- **Request Headers:** Every HTTP call automatically attaches the active tenant header:
  ```http
  X-Organization-Id: 8f4e2b10-6c9a-4d2b-9e4a-1a2b3c4d5e6f
  ```
- **Organization Switcher (Super Admin & Multi-Org Users):**
  - Instant workspace switching via organization dropdown.
  - Updates Zustand `activeOrg` state.
  - Flushes TanStack Query cache (`queryClient.clear()`) to guarantee zero cross-tenant data leakage in client memory.

---

## 6. AI Architecture & Vector Layer Integration

### 6.1 Backend AI Stack
- **Inference LLM:** Local `Ollama` hosting `Qwen2.5:7B` (`http://localhost:11434`).
- **Embedding Model:** `nomic-embed-text` (768 dimensions), fallback to `bge-m3`.
- **Vector Database:** `Qdrant Cloud` (`http://localhost:6333`).
- **Data Ingestion Pipeline:** Unstructured document extraction (PDF, DOCX, TXT), semantic sliding-window chunking (500 tokens, 50 token overlap), dense vector embedding generation, and Qdrant collection upserts with tenant filtering (`organizationId`).

### 6.2 The 5 AI Copilots & Intelligence Engines
1. **HR Copilot (`/api/v1/ai/hr-copilot`):** Conversational Q&A on organization policies, leave balances, benefits, and company handbooks with mandatory grounded citations (`sourceId`, `documentTitle`, `similarityScore`).
2. **Recruiter Copilot (`/api/v1/ai/recruiter-copilot`):** Candidate resume-to-job matching, candidate comparison matrix, AI-generated technical/behavioral interview question sets, and hiring recommendations.
3. **Promotion Readiness Intelligence (`/api/v1/ai/promotion-intelligence`):** Multi-factor readiness scoring (Goal achievement, KPI scores, attendance, appraisal ratings, leadership potential), 9-box mapping, and succession planning.
4. **Attrition Prediction Intelligence (`/api/v1/ai/attrition-intelligence`):** Flight-risk prediction engine (0-100% risk score), primary contributing factors (comp-ratio, tenure, overtime, pulse sentiment), and automated retention actions.
5. **Executive Workforce Copilot (`/api/v1/ai/executive-copilot`):** C-suite strategic decision support, workforce health analytics, organizational restructuring simulations, and KPI anomaly explanations.

### 6.3 Frontend AI Integration Requirements
- **Streaming Response Architecture:** While backend endpoints currently return synchronous JSON, frontend UI components must support Server-Sent Events (SSE) or chunked buffer rendering to stream markdown tokens for optimal perceived latency.
- **Interactive Citations Drawer:** Hovering or clicking a citation badge (`[Doc: Employee Handbook p.14]`) slides out a drawer displaying the verified document excerpt with similarity score indicator.
- **Deterministic Offline Feedback:** Clear fallback UI when Ollama or Qdrant is initializing or operating in fallback mode.
- **Feedback Collection Loop:** In-line thumbs-up / thumbs-down buttons that trigger `POST /api/v1/ai/hr-copilot/feedback` with rating and user comments.

---

## 7. API Standards & Data Envelopes

### 7.1 Success Envelope
All `200 OK` and `201 Created` responses adhere to:
```json
{
  "success": true,
  "message": "Resource retrieved successfully",
  "data": { ... },
  "meta": {
    "timestamp": "2026-11-09T12:00:00.000Z",
    "requestId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 142,
      "totalPages": 8
    }
  }
}
```

### 7.2 Error Envelope
All `4xx` and `5xx` responses adhere to:
```json
{
  "success": false,
  "error": {
    "code": "FEATURE_DISABLED",
    "message": "RECRUITMENT module is not enabled for this organization.",
    "details": [],
    "requestId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "timestamp": "2026-11-09T12:00:00.000Z"
  }
}
```

### 7.3 Frontend API Client Specification
- **Auto-Unwrapping:** Axios interceptor unwraps `response.data.data` and attaches `meta` to query results.
- **Uniform Error Handling:** Centralized toast notification system catching `error.code` and presenting human-friendly explanations with a copyable `requestId` for support diagnostics.

---

## 8. State Management Recommendation

```
+-----------------------------------------------------------------------------------------+
|                               STATE MANAGEMENT TOPOLOGY                                 |
+-----------------------------------------------------------------------------------------+
| Level 1: Server Cache   | TanStack Query v5                                             |
|                         | - Cache lifetime: 5 minutes stale time, 30 min gcTime         |
|                         | - Query key factories: ['employees', 'list', { dept, page }]   |
|                         | - Automatic optimistic updates on mutations                   |
|-------------------------+---------------------------------------------------------------|
| Level 2: Session/Auth   | Zustand `useAuthStore`                                        |
|                         | - User profile, roles, permissions, active tenant, tokens     |
|                         | - Syncs with secure browser storage                           |
|-------------------------+---------------------------------------------------------------|
| Level 3: UI Shell State | Zustand `useUIStore`                                          |
|                         | - Sidebar collapsed/expanded, mobile drawer open/close        |
|                         | - Dark/Light mode theme toggle                                |
|                         | - Command palette (Cmd+K) modal open/close                    |
|                         | - Active Copilot drawer panel (HR / Recruiter / Exec)         |
|-------------------------+---------------------------------------------------------------|
| Level 4: Complex Flows  | Zustand Slice per Feature (Payroll Process, ATS Wizard)      |
|                         | - Multi-step wizard state, transient calculations            |
|-------------------------+---------------------------------------------------------------|
| Level 5: Form State     | React Hook Form + Zod                                         |
|                         | - Local component form state, field validation, dirty tracking|
+-----------------------------------------------------------------------------------------+
```

---

## 9. Design System Strategy

### 9.1 Visual Philosophy
- **Identity:** NEXUS AI represents an enterprise-grade "Mission Control for People & Work".
- **Design Tokens:** Strict contrast ratios meeting WCAG 2.1 AA standards.
  - **Primary Brand:** Deep Indigo (`#4F46E5` / `hsl(243, 75%, 59%)`)
  - **Success / Healthy:** Emerald (`#10B981`)
  - **Warning / At Risk:** Amber (`#F59E0B`)
  - **Destructive / High Flight Risk:** Crimson (`#EF4444`)
  - **Neutral / Surface:** Slate / Zinc range (`#0F172A` for dark, `#F8FAFC` for light)
- **Typography:** Inter or Geist Sans for UI readability; JetBrains Mono for system codes (`EMP-0001`, `DOC-2026-001`, `REQ-0042`).

### 9.2 Core Component Atoms & Molecules
1. **`DataTable`:** TanStack Table v8 wrapper with column sorting, fuzzy search filter, row selection, export to CSV, pagination controls, and column visibility toggle.
2. **`MetricCard`:** Displays KPI value, trend delta indicator (`+12.4% vs last mo`), sparkline miniature chart, and tooltip explanation.
3. **`StatusBadge`:** Standardized badges for leave statuses (`APPROVED`, `PENDING`), task priorities (`HIGH`, `URGENT`), and attendance states (`PRESENT`, `LATE`, `ON_LEAVE`).
4. **`CopilotDrawer`:** Expandable side-sheet containing conversational AI chat interface, message history, prompt quick-action chips, and source citations view.
5. **`KanbanBoard`:** Drag-and-drop board for ATS stages (`APPLIED`, `SCREENING`, `INTERVIEW`, `OFFER`) and Project tasks (`TODO`, `IN_PROGRESS`, `DONE`).

---

## 10. Navigation Strategy

### 10.1 Global Layout Architecture
- **Persistent Header:**
  - Tenant / Organization Switcher (displays organization logo, name, tier badge).
  - Global Search / Command Bar (`Cmd + K` search across employees, documents, tasks, actions).
  - AI Assistant Quick Launcher (One-click toggle for HR Copilot / Executive Copilot).
  - Notification Center (Bell icon with unread badge, real-time approval requests).
  - User Avatar & Quick Menu (Profile, Preferences, Tenant Settings, Sign Out).
- **Collapsible Sidebar:**
  - Grouped into 7 logical operational hubs (Core HRMS, Workforce & Time, Compensation & Finance, Talent & Performance, Recruitment & LMS, Operations & Docs, Intelligence & AI).
  - Dynamically renders navigation links based on user permissions and organization feature flags.

---

## 11. Technical Risks & Identified Gaps

| Category | Identified Gap / Risk | Architectural Mitigation Strategy |
| :--- | :--- | :--- |
| **Frontend Codebase** | Zero existing frontend code in repo. Complete greenfield build required. | Establish clean modular Next.js 14+ App Router architecture with strict feature-sliced folders. |
| **Token Refresh Race**| Multiple parallel dashboard queries returning 401 could trigger multiple refresh token calls, causing token reuse invalidation. | Implement a singleton Axios request queue that holds parallel requests while a single refresh completes. |
| **AI Stream Latency** | Backend currently responds synchronously with complete JSON envelopes rather than SSE streaming. | Design frontend Copilot components with typewriter effect fallback now, while preparing SSE transport adapter. |
| **Feature Flag Cache** | Changes to tenant feature flags in backend take up to 500ms to propagate. | Invalidate frontend feature flag queries immediately upon receiving `403 FEATURE_DISABLED` errors. |
| **Role Complexity** | 9 roles and 127 permissions create potentially complex client authorization code. | Centralize permission checks into a unified `usePermission(perm)` hook and declarative `<Can>` wrapper. |
| **High Data Volume** | Modules like Attendance Logs and Timesheets contain tens of thousands of rows. | Enforce server-side pagination across all list views and use TanStack Virtual for long tables. |
| **Large Schema Scale** | 48 Prisma models require extensive TypeScript interface coverage on frontend. | Implement automated TypeScript type generation mirroring backend DTOs and Zod schemas. |

---

## 12. Sprint 0 Assessment Conclusion

The NEXUS AI backend is exceptionally mature, strictly typed, and comprehensively certified at v12.1.0. The clean separation into 12 sprint modules, standardized REST envelopes, granular RBAC permissions, and multi-tenant feature flags provide an ideal foundation for building an enterprise-grade frontend application. 

Sprint 0 architecture audit is **APPROVED** to proceed to detailed module-by-module API mapping and roadmap definition.

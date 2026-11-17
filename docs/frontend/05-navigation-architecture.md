# NEXUS AI — Navigation Architecture & Global Shell Design

**Document Version:** `2.0.0`  
**Classification:** Enterprise User Interface & Navigation Specification  
**Sprint:** Frontend Sprint 2 — Application Shell & Navigation Platform  
**Target Viewports:** Desktop (1440px+), Laptop (1024px-1439px), Tablet (768px-1023px), Mobile (<768px)  
**Status:** Certified Architectural Design  

---

## 1. Global Shell Layout Architecture

The NEXUS AI application shell uses a responsive 3-zone layout with an optional contextual AI copilot drawer:

```
+---------------------------------------------------------------------------------------------------------+
| [LOGO] NEXUS AI   [Org Switcher v]   [Breadcrumbs: People > Employees]    [Cmd+K Search]   [Bell 3] [User]  | <- Header (64px)
+-------------------+-------------------------------------------------------------------------------------+
| SIDEBAR (260px)   | MAIN CONTENT CANVAS                                              | AI DRAWER (400px)|
|                   |                                                                  | (Dockable)       |
| [Dashboard]       | Page Title Header                                                | Conversational   |
|                   | Action Buttons (e.g. [+ New Employee], [Export CSV])              | HR / Exec Copilot|
| > People          |------------------------------------------------------------------| Chat Stream      |
| > Talent          |                                                                  |                  |
| > Operations      | Main Data Tables / Charts / Tabbed Views                         | Grounded         |
| > Employee Exp    |                                                                  | Citations        |
| > AI Intelligence |                                                                  | [Doc: Policy p.4]|
| > Administration  |                                                                  |                  |
|                   |                                                                  | Prompt Quick-    |
| [<< Collapse]     |                                                                  | Action Chips     |
+-------------------+------------------------------------------------------------------+------------------+
```

---

## 2. Sidebar Navigation Architecture

### 2.1 Dimensions & Responsive States
- **Expanded Width:** `260px` (Default on desktop $\ge 1280\text{px}$).
- **Collapsed Width:** `72px` (Icon-only mode with floating tooltips).
- **Mobile Drawer:** Overlay sheet sliding in from left on viewports $< 768\text{px}$.
- **State Persistence:** User sidebar preference (`sidebarCollapsed`) stored in Zustand UI Store and synchronized with `localStorage`.

### 2.2 Navigation Hubs & Menu Hierarchy (Sprint 2 Specification)

The sidebar is structured into **7 Core Operational Groups**:

#### Group 1: Dashboard
- **Executive / Operational Dashboard** (`/dashboard`): Home dashboard personalized by role.

#### Group 2: People (`FeatureFlagKey.HRMS`)
- **Employees** (`/people/employees`): Staff roster, search, employee codes (`EMP-XXXXXX`). Requires `employee.read`.
- **Attendance** (`/people/attendance`): Check-in/out logs, calendar heatmap, regularization. Requires `attendance.read`.
- **Leave** (`/people/leave`): Annual balance cards, leave requests, approval inbox. Requires `leave.read`.

#### Group 3: Talent (`FeatureFlagKey.HRMS`)
- **Performance** (`/talent/performance`): OKRs, KPIs, 360 feedback, 9-Box talent matrix. Gated by `PERFORMANCE` flag and `review.read`.
- **Recruitment** (`/talent/recruitment`): Requisitions, job postings, candidate ATS Kanban pipeline. Gated by `RECRUITMENT` flag and `candidate.read`.
- **Learning** (`/talent/learning`): Course catalog, certifications, skill matrix. Gated by `LEARNING` flag and `learning.read`.

#### Group 4: Operations (`FeatureFlagKey.HRMS`)
- **Documents** (`/operations/documents`): Enterprise DMS, digital signatures, compliance tracking. Gated by `DOCUMENT_MANAGEMENT` flag and `document.read`.
- **Workflows** (`/operations/workflows`): Unified approval inbox, visual process builder, SLA monitor. Gated by `WORKFLOW_ENGINE` flag and `workflow.read`.

#### Group 5: Employee Experience (`FeatureFlagKey.EMPLOYEE_EXPERIENCE`)
- **Recognition** (`/experience/recognition`): Peer kudos, reward points, badges.
- **Communities** (`/experience/communities`): Social channels, interest groups, company culture feed.
- **Surveys** (`/experience/surveys`): Pulse surveys, sentiment analytics, feedback forms.

#### Group 6: AI Intelligence (`FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE`)
- **HR Copilot** (`/ai/hr-copilot`): Grounded policy Q&A assistant with document citations. Requires `ai.copilot.chat`.
- **Recruiter Copilot** (`/ai/recruiter-copilot`): Resume matching, gap analysis, and interview question generator. Requires `ai.recruiter.chat`.
- **Promotion Intelligence** (`/ai/promotion-intelligence`): 9-box positioning and leadership readiness scoring. Requires `ai.promotion.read`.
- **Attrition Intelligence** (`/ai/attrition-intelligence`): Flight risk radar and retention recommendations. Requires `ai.attrition.read`.
- **Executive Copilot** (`/ai/executive-copilot`): Strategic C-suite workforce advisor. Requires `ai.executive.read`.

#### Group 7: Administration (System Roles Only)
- **Users** (`/admin/users`): User directory, invitations, active states. Requires `user.read`.
- **Roles** (`/admin/roles`): Custom roles & permission matrix. Requires `role.read`.
- **Permissions** (`/admin/permissions`): System permission catalog. Requires `role.read`.
- **Audit Logs** (`/admin/audit-logs`): Immutable audit compliance ledger. Requires `audit.read`.

---

## 3. Dynamic Breadcrumb Resolver

Breadcrumbs automatically map URL paths to hierarchical labels:
- `/dashboard` $\rightarrow$ `Dashboard`
- `/people/employees` $\rightarrow$ `Dashboard` > `People` > `Employees`
- `/people/employees/EMP-0042` $\rightarrow$ `Dashboard` > `People` > `Employees` > `EMP-0042 (Sarah Jenkins)`
- `/talent/recruitment/pipeline` $\rightarrow$ `Dashboard` > `Talent` > `Recruitment` > `Candidate Pipeline`
- `/ai/hr-copilot` $\rightarrow$ `Dashboard` > `AI Intelligence` > `HR Policy Copilot`

---

## 4. Multi-Tenant Organization Switcher Workflow

When the user selects an organization from the Header Switcher:
1. `useTenantStore.setActiveTenant(newTenant)` updates tenant metadata in memory.
2. `queryClient.cancelQueries()` halts all active inflight queries.
3. `queryClient.clear()` completely wipes all cached remote query data to guarantee zero cross-tenant data leakage.
4. `useNotificationStore.setNotifications([])` resets the notification drawer.
5. `apiClient` automatically injects `X-Organization-Id: newTenant.id` on all subsequent requests.
6. The router navigates to `/dashboard` under the new tenant scope.

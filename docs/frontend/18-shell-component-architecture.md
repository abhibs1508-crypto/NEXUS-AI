# NEXUS AI — Enterprise Application Shell Architecture

**Document Version:** `1.0.0`  
**Classification:** Frontend Application Shell & SaaS Layout Framework  
**Framework:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + Framer Motion  
**Target Roles:** Platform Super Admin, Organization Admin, HR, Recruiter, Payroll, Manager, Employee, Executive  
**Status:** Certified Architecture Specification  

---

## 1. Design & Architectural Philosophy

The NEXUS AI Application Shell is engineered to match the operational clarity, visual restraint, and enterprise authority of industry benchmarks such as Linear, Notion Enterprise, Workday, and Microsoft 365. It provides a distraction-free, high-density "Enterprise Control Center" workspace.

### Core Tenets
1. **Zero Layout Shifts:** Stable navigation grids preventing Cumulative Layout Shift ($\text{CLS} < 0.05$).
2. **Context-Preserving Multi-Tenancy:** Dynamic tenant isolation guarantees that switching active organizations completely flushes stale client-side caches while seamlessly re-orienting the active viewport.
3. **Responsive Workspace Tiering:**
   - **Desktop ($\ge 1280\text{px}$):** Persistent 260px expanded sidebar, full header actions, floating contextual command dock.
   - **Tablet ($768\text{px} - 1279\text{px}$):** Compact 72px icon-only collapsible sidebar with floating interactive flyouts.
   - **Mobile ($< 768\text{px}$):** Slide-out drawer navigation with swipe dismiss, compact header with touch targets $\ge 44\text{px}$.
4. **Declarative Security Boundaries:** Navigation items, quick actions, and search categories pass through runtime RBAC (`usePermission`) and Feature Flag (`useFeatureFlag`) guards before rendering.

---

## 2. Shell Layout Hierarchy & Component Topology

```
+-------------------------------------------------------------------------------------------------------------------+
|                                                 AppShell Root                                                     |
+-------------------------------------------------------------------------------------------------------------------+
| Header (64px fixed)                                                                                               |
| - [Mobile Toggle] [Workspace Indicator] [Breadcrumbs] --------- [Global Search Cmd+K] [Theme] [Bell] [UserMenu] |
+---------------------------------------------------+---------------------------------------------------------------+
| Sidebar (260px expanded / 72px collapsed)         | ContentViewport (Flex-1 overflow-y-auto)                      |
|                                                   |                                                               |
| [SidebarHeader: Org Logo & Tier Badge]            | PageContainer (max-w-7xl mx-auto px-6 py-6)                   |
|                                                   |                                                               |
| [SidebarWorkspaceIndicator]                       | - Page Header (Title, Subtitle, Breadcrumb trail, Action Bar) |
|                                                   |                                                               |
| [Navigation Groups]                               | SectionContainer                                              |
| > Dashboard                                       | - Metric Cards Grid                                           |
| > People (Employees, Attendance, Leave)           | - Filter Bars & Data Grids                                    |
| > Talent (Performance, Recruitment, Learning)     | - Detailed Entity Views                                       |
| > Operations (Documents, Workflows)               |                                                               |
| > Employee Experience (Recognition, Feeds)        |                                                               |
| > AI Intelligence (Copilots & Decision Engines)   |                                                               |
| > Administration (Users, Roles, Audit Logs)       |                                                               |
|                                                   |                                                               |
| [SidebarCollapser] [SidebarFooter]                |                                                               |
+---------------------------------------------------+---------------------------------------------------------------+
| Overlays: CommandPalette Modal (Cmd+K) | NotificationDrawer (Right Sheet) | SearchOverlay | OrgSwitcher Modal    |
+-------------------------------------------------------------------------------------------------------------------+
```

---

## 3. Shell Component Specifications

### 3.1 `AppShell` (`src/components/shell/AppShell.tsx`)
- Top-level layout container wrapping authenticated pages.
- Houses the fixed `Header`, responsive `Sidebar`, `ContentViewport`, and global modal portals (`CommandPalette`, `NotificationDrawer`, `OrganizationSwitcher`).
- Manages global keyboard shortcuts (`Cmd+K`, `Ctrl+K`, `Escape`).

### 3.2 `AuthenticatedLayout` (`src/components/shell/AuthenticatedLayout.tsx`)
- Orchestrates session validity (`ProtectedRoute`), loading states, and automatic redirection to `/login` if unauthenticated.
- Initializes tenant synchronization upon session hydration.

### 3.3 `DashboardLayout` (`src/components/shell/DashboardLayout.tsx`)
- Layout wrapper tailored for analytical hubs, providing standardized padding and responsive columns.

### 3.4 `PageContainer` (`src/components/shell/PageContainer.tsx`)
- Bounds content to ergonomic reading and interaction widths (default: `max-w-7xl`, optional `fluid` mode for data-dense tables).
- Enforces consistent page margin standards (`px-4 sm:px-6 lg:px-8 py-6`).

### 3.5 `ContentViewport` (`src/components/shell/ContentViewport.tsx`)
- Primary scrollable container (`flex-1 overflow-y-auto min-h-0`).
- Implements custom scrollbar styles matching the dark/light control center theme.

### 3.6 `SectionContainer` (`src/components/shell/SectionContainer.tsx`)
- Isolates discrete page sections (e.g. Metric Summary, Table View, Secondary Tabs) with uniform vertical spacing (`gap-6`).

### 3.7 `ResponsiveWorkspace` (`src/components/shell/ResponsiveWorkspace.tsx`)
- Context provider detecting viewport breakpoints (`isMobile`, `isTablet`, `isDesktop`) using resize observers.

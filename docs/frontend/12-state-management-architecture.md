# NEXUS AI — State Management Architecture & Store Specification

**Document Version:** `1.0.0`  
**Classification:** Client State, Cache Topology & Store Architecture  
**Libraries:** Zustand v5 (Client/Session State) + TanStack Query v5 (Server State)  
**Status:** Certified Architecture Specification  

---

## 1. State Topology & Principles

NEXUS AI separates state into two distinct lifecycles:
1. **Server State (TanStack Query v5):** Remote data fetched from `/api/v1/*` (employees, payroll cycles, ATS applications, documents). Managed via cache keys, automatic garbage collection, and optimistic mutation rollbacks.
2. **Client State (Zustand v5):** Ephemeral UI state, authentication tokens, active tenant identity, feature flag entitlements, notifications, and navigation states.

```
+-----------------------------------------------------------------------------------------+
|                                STATE MANAGEMENT TOPOLOGY                                 |
+-----------------------------------------------------------------------------------------+
| Level 1: Server Cache   | TanStack Query v5                                             |
|                         | - Query key factory: ['tenantId', 'module', 'action', params] |
|                         | - Cache lifetime: 5min staleTime, 30min gcTime                |
|                         | - Cache cleared completely on tenant switch                   |
|-------------------------+---------------------------------------------------------------|
| Level 2: Auth & Session | `useAuthStore`                                                |
|                         | - In-memory access token, user profile, roles, permissions    |
|                         | - Silent refresh loop & session recovery                      |
|-------------------------+---------------------------------------------------------------|
| Level 3: Tenant Scope   | `useTenantStore`                                              |
|                         | - Active organization metadata, slug, branding tokens         |
|                         | - Strict tenant boundary assertions                           |
|-------------------------+---------------------------------------------------------------|
| Level 4: Feature Flags  | `useFeatureFlagStore`                                         |
|                         | - 16 tenant modular flags, instant conditional evaluation    |
|-------------------------+---------------------------------------------------------------|
| Level 5: Notifications  | `useNotificationStore`                                        |
|                         | - Real-time approval requests, unread count, badge telemetry  |
|-------------------------+---------------------------------------------------------------|
| Level 6: Command & UI   | `useCommandPaletteStore`, `useUIStore`                        |
|                         | - Cmd+K modal, sidebar collapse, theme (dark/light/system)    |
+-----------------------------------------------------------------------------------------+
```

---

## 2. Core Zustand Stores Specification

### 2.1 `useAuthStore`
- **Purpose:** Manages authentication lifecycle, access tokens, and current user profile.
- **State Properties:**
  - `accessToken: string | null` (held strictly in memory)
  - `refreshToken: string | null` (synchronized with secure storage)
  - `user: AuthenticatedUserSummary | null`
  - `isAuthenticated: boolean`
  - `isLoading: boolean`
- **Actions:**
  - `setSession(accessToken, refreshToken, user)`
  - `setTokens(accessToken, refreshToken)`
  - `logout()` (revokes session, purges memory, flushes React Query cache)

### 2.2 `useTenantStore`
- **Purpose:** Manages tenant context, multi-organization switching, and tenant isolation.
- **State Properties:**
  - `activeTenant: OrganizationSummary | null`
  - `availableTenants: OrganizationSummary[]`
  - `isSwitching: boolean`
- **Actions:**
  - `switchTenant(tenantId)` (triggers `queryClient.clear()`, sets active tenant, updates router)
  - `setAvailableTenants(tenants)`

### 2.3 `useFeatureFlagStore`
- **Purpose:** Fast, synchronous feature flag checks throughout the UI.
- **State Properties:**
  - `flags: Record<FeatureFlagKeyName, boolean>`
  - `isLoaded: boolean`
- **Actions:**
  - `setFlags(flagsRecord)`
  - `isEnabled(flagKey): boolean`

### 2.4 `useUIStore`
- **Purpose:** UI shell display preferences.
- **State Properties:**
  - `theme: 'dark' | 'light' | 'system'`
  - `sidebarCollapsed: boolean`
  - `copilotDrawerOpen: boolean`
  - `activeCopilotMode: 'hr' | 'recruiter' | 'executive'`
- **Actions:**
  - `setTheme(theme)`
  - `toggleSidebar()`
  - `toggleCopilotDrawer(mode?)`

### 2.5 `useNotificationStore`
- **Purpose:** Approval requests, system alerts, unread counts.
- **State Properties:**
  - `notifications: NotificationItem[]`
  - `unreadCount: number`
- **Actions:**
  - `addNotification(item)`
  - `markAsRead(id)`
  - `markAllAsRead()`
  - `removeNotification(id)`

### 2.6 `useCommandPaletteStore`
- **Purpose:** Global `Cmd + K` search modal.
- **State Properties:**
  - `isOpen: boolean`
  - `searchQuery: string`
  - `recentSearches: string[]`
- **Actions:**
  - `open()` / `close()` / `toggle()`
  - `setSearchQuery(query)`
  - `addRecentSearch(query)`

---

## 3. TanStack Query v5 Strategy

### 3.1 Tenant-Scoped Cache Key Factory
To guarantee absolute tenant boundary isolation, every query key begins with the active `tenantId`:

```typescript
export const queryKeys = {
  employees: {
    all: (orgId: string) => [orgId, 'employees'] as const,
    list: (orgId: string, filters: Record<string, any>) => [orgId, 'employees', 'list', filters] as const,
    detail: (orgId: string, id: string) => [orgId, 'employees', 'detail', id] as const,
  },
  payroll: {
    all: (orgId: string) => [orgId, 'payroll'] as const,
    runs: (orgId: string, cycleId: string) => [orgId, 'payroll', 'runs', cycleId] as const,
  },
  ai: {
    copilotHistory: (orgId: string, convId: string) => [orgId, 'ai', 'copilot', convId] as const,
  },
};
```

### 3.2 Tenant Boundary Cache Clearance
When the user switches organizations via `useTenantStore.switchTenant(newOrgId)`:
```typescript
import { queryClient } from '@/lib/api/query-client';

export const handleTenantSwitch = async (newTenantId: string) => {
  // 1. Purge entire TanStack Query cache
  queryClient.clear();

  // 2. Cancel all pending outgoing requests
  queryClient.cancelQueries();

  // 3. Update active tenant in state
  useTenantStore.getState().setActiveTenant(newTenantId);
};
```

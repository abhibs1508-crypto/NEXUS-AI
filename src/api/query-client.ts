import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      retry: (failureCount, error: unknown) => {
        // Do not retry 401, 403, 404
        const err = error as { status?: number; response?: { status?: number } } | undefined;
        const status = err?.status || err?.response?.status;
        if (status === 401 || status === 403 || status === 404) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

/**
 * Tenant-Aware Query Key Factory
 * Automatically scopes query keys with the active organizationId to prevent cross-tenant data leakage.
 */
export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  tenant: {
    detail: (orgId: string) => [orgId, 'tenant', 'detail'] as const,
    features: (orgId: string) => [orgId, 'tenant', 'features'] as const,
    settings: (orgId: string) => [orgId, 'tenant', 'settings'] as const,
    roles: (orgId: string) => [orgId, 'tenant', 'roles'] as const,
    permissions: () => ['global', 'permissions'] as const,
    users: (orgId: string, filters: Record<string, unknown>) =>
      [orgId, 'tenant', 'users', filters] as const,
  },
  hrms: {
    employees: (orgId: string, filters: Record<string, unknown>) =>
      [orgId, 'hrms', 'employees', filters] as const,
    employee: (orgId: string, id: string) =>
      [orgId, 'hrms', 'employee', id] as const,
    departments: (orgId: string) => [orgId, 'hrms', 'departments'] as const,
    teams: (orgId: string, deptId?: string) =>
      [orgId, 'hrms', 'teams', deptId] as const,
  },
  attendance: {
    logs: (orgId: string, filters: Record<string, unknown>) =>
      [orgId, 'attendance', 'logs', filters] as const,
    timeline: (orgId: string, empId: string, month: number, year: number) =>
      [orgId, 'attendance', 'timeline', empId, month, year] as const,
    leaves: (orgId: string, filters: Record<string, unknown>) =>
      [orgId, 'attendance', 'leaves', filters] as const,
  },
  payroll: {
    runs: (orgId: string, cycleId: string) =>
      [orgId, 'payroll', 'runs', cycleId] as const,
    payslipsMe: () => ['payroll', 'payslips', 'me'] as const,
  },
  ai: {
    copilotHistory: (orgId: string, convId: string) =>
      [orgId, 'ai', 'copilot', 'history', convId] as const,
  },
};

/**
 * Clear client cache completely on tenant switch
 */
export const invalidateTenantQueries = async (): Promise<void> => {
  queryClient.cancelQueries();
  queryClient.clear();
};

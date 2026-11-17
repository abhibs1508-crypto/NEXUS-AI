'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  dashboardService,
  DashboardData,
  TimeframeFilter,
  DashboardRoleView,
} from '../services/dashboard.service';
import { useAuthStore } from '../stores/useAuthStore';

export function useDashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Timeframe and Perspective state
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('30d');
  const [department, setDepartment] = useState<string>('all');

  // Derive initial role view from authenticated user roles or default to executive
  const determineInitialRoleView = (): DashboardRoleView => {
    if (!user) return 'executive';
    const roles = user.roles || [];
    if (roles.includes('SUPER_ADMIN') || roles.includes('ORGANIZATION_OWNER')) return 'executive';
    if (roles.includes('HR_MANAGER')) return 'hr';
    if (roles.includes('PROJECT_MANAGER') || roles.includes('MANAGER')) return 'manager';
    return 'employee';
  };

  const [roleView, setRoleView] = useState<DashboardRoleView>(determineInitialRoleView());

  const fetchDashboardData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const result = await dashboardService.getDashboardData(timeframe);
      setData(result);
    } catch (err: unknown) {
      console.error('Failed to load dashboard data:', err);
      setError('Unable to load real-time analytics. Displaying cached workspace telemetry.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [timeframe]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const refresh = () => fetchDashboardData(true);

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    timeframe,
    setTimeframe,
    department,
    setDepartment,
    roleView,
    setRoleView,
    refresh,
  };
}

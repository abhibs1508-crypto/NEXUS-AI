'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { useEmployees } from '../hooks/useEmployees';
import { useDepartments } from '../hooks/useDepartments';
import { useTeams } from '../hooks/useTeams';
import { useDesignations } from '../hooks/useDesignations';

export interface WorkforceDataContextType {
  employeeCount: number;
  activeEmployeeCount: number;
  inactiveEmployeeCount: number;
  departmentCount: number;
  teamCount: number;
  designationCount: number;
  recentlyJoinedCount: number;
  isLoading: boolean;
  isError: boolean;
  hasRealData: boolean;
  refresh: () => void;
}

const WorkforceDataContext = createContext<WorkforceDataContextType>({
  employeeCount: 0,
  activeEmployeeCount: 0,
  inactiveEmployeeCount: 0,
  departmentCount: 0,
  teamCount: 0,
  designationCount: 0,
  recentlyJoinedCount: 0,
  isLoading: false,
  isError: false,
  hasRealData: false,
  refresh: () => {},
});

export const WorkforceDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    data: employeesData,
    isLoading: isEmpLoading,
    isError: isEmpError,
    refetch: refetchEmployees,
  } = useEmployees({ limit: 100 });

  const {
    data: departmentsData,
    isLoading: isDeptLoading,
    isError: isDeptError,
    refetch: refetchDepartments,
  } = useDepartments({ limit: 100 });

  const {
    data: teamsData,
    isLoading: isTeamLoading,
    isError: isTeamError,
    refetch: refetchTeams,
  } = useTeams({ limit: 100 });

  const {
    data: designationsData,
    isLoading: isDesigLoading,
    isError: isDesigError,
    refetch: refetchDesignations,
  } = useDesignations({ limit: 100 });

  const stats = useMemo(() => {
    const items = employeesData?.items || [];
    const totalEmp = employeesData?.pagination?.total ?? items.length;
    const active = items.filter((e) => e.status === 'ACTIVE').length;
    const inactive = items.filter((e) => e.status !== 'ACTIVE').length;

    // Recently joined (within last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recent = items.filter((e) => {
      const joinDate = new Date(e.joiningDate);
      return !isNaN(joinDate.getTime()) && joinDate >= thirtyDaysAgo;
    }).length;

    const deptTotal = departmentsData?.pagination?.total ?? (departmentsData?.items?.length || 0);
    const teamTotal = teamsData?.pagination?.total ?? (teamsData?.items?.length || 0);
    const desigTotal = designationsData?.pagination?.total ?? (designationsData?.items?.length || 0);

    const hasData = totalEmp > 0 || deptTotal > 0;

    return {
      employeeCount: totalEmp,
      activeEmployeeCount: active,
      inactiveEmployeeCount: inactive,
      departmentCount: deptTotal,
      teamCount: teamTotal,
      designationCount: desigTotal,
      recentlyJoinedCount: recent,
      hasRealData: hasData,
    };
  }, [employeesData, departmentsData, teamsData, designationsData]);

  const isLoading = isEmpLoading || isDeptLoading || isTeamLoading || isDesigLoading;
  const isError = isEmpError || isDeptError || isTeamError || isDesigError;

  const refresh = () => {
    refetchEmployees();
    refetchDepartments();
    refetchTeams();
    refetchDesignations();
  };

  return (
    <WorkforceDataContext.Provider
      value={{
        ...stats,
        isLoading,
        isError,
        refresh,
      }}
    >
      {children}
    </WorkforceDataContext.Provider>
  );
};

export const useWorkforceData = () => useContext(WorkforceDataContext);

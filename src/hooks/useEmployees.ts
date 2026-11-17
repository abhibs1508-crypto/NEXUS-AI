'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hrmsService } from '../services/hrms.service';
import { ListEmployeesParams, CreateEmployeeInput } from '../types/hrms.types';

export const useEmployees = (params?: ListEmployeesParams) => {
  return useQuery({
    queryKey: ['employees', params],
    queryFn: () => hrmsService.listEmployees(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useEmployee = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ['employee', id],
    queryFn: () => (id ? hrmsService.getEmployeeById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });
};

export const useEmployeeReportingTree = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ['employee-reporting-tree', id],
    queryFn: () => (id ? hrmsService.getReportingTree(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEmployeeInput) => hrmsService.createEmployee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateEmployeeInput> }) =>
      hrmsService.updateEmployee(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => hrmsService.deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

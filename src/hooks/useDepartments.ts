'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hrmsService } from '../services/hrms.service';
import { CreateDepartmentInput } from '../types/hrms.types';

export const useDepartments = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  parentDepartmentId?: string;
}) => {
  return useQuery({
    queryKey: ['departments', params],
    queryFn: () => hrmsService.listDepartments(params),
    staleTime: 1000 * 60 * 3,
  });
};

export const useDepartment = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ['department', id],
    queryFn: () => (id ? hrmsService.getDepartmentById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 3,
  });
};

export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDepartmentInput) => hrmsService.createDepartment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateDepartmentInput> }) =>
      hrmsService.updateDepartment(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['department', variables.id] });
    },
  });
};

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => hrmsService.deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hrmsService } from '../services/hrms.service';
import { CreateDesignationInput } from '../types/hrms.types';

export const useDesignations = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  level?: number;
}) => {
  return useQuery({
    queryKey: ['designations', params],
    queryFn: () => hrmsService.listDesignations(params),
    staleTime: 1000 * 60 * 5,
  });
};

export const useDesignation = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ['designation', id],
    queryFn: () => (id ? hrmsService.getDesignationById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateDesignation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDesignationInput) => hrmsService.createDesignation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designations'] });
    },
  });
};

export const useUpdateDesignation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateDesignationInput> }) =>
      hrmsService.updateDesignation(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['designations'] });
      queryClient.invalidateQueries({ queryKey: ['designation', variables.id] });
    },
  });
};

export const useDeleteDesignation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => hrmsService.deleteDesignation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designations'] });
    },
  });
};

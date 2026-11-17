'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hrmsService } from '../services/hrms.service';
import { CreateTeamInput } from '../types/hrms.types';

export const useTeams = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  departmentId?: string;
  status?: string;
}) => {
  return useQuery({
    queryKey: ['teams', params],
    queryFn: () => hrmsService.listTeams(params),
    staleTime: 1000 * 60 * 3,
  });
};

export const useTeam = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ['team', id],
    queryFn: () => (id ? hrmsService.getTeamById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 3,
  });
};

export const useCreateTeam = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTeamInput) => hrmsService.createTeam(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

export const useUpdateTeam = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateTeamInput> }) =>
      hrmsService.updateTeam(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['team', variables.id] });
    },
  });
};

export const useDeleteTeam = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => hrmsService.deleteTeam(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['workforce-metrics'] });
    },
  });
};

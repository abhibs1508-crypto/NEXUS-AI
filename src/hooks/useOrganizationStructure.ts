'use client';

import { useQuery } from '@tanstack/react-query';
import { hrmsService } from '../services/hrms.service';

export const useOrganizationStructure = () => {
  return useQuery({
    queryKey: ['organization-structure'],
    queryFn: () => hrmsService.getOrganizationStructure(),
    staleTime: 1000 * 60 * 5,
  });
};

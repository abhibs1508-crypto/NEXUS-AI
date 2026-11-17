'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { useTenantStore } from '../stores/useTenantStore';
import { useAuthStore } from '../stores/useAuthStore';
import { OrganizationSummary } from '../api/types';
import { invalidateTenantQueries } from '../api/query-client';

interface TenantContextType {
  activeTenant: OrganizationSummary | null;
  availableTenants: OrganizationSummary[];
  isSwitching: boolean;
  switchTenant: (tenant: OrganizationSummary) => Promise<void>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeTenant, availableTenants, isSwitching, setActiveTenant, setSwitching } =
    useTenantStore();
  const { user } = useAuthStore();

  useEffect(() => {
    // Sync active tenant with authenticated user's organization on initial login
    if (user?.organization && !activeTenant) {
      setActiveTenant({
        id: user.organization.id,
        name: user.organization.name,
        slug: user.organization.slug,
        logoUrl: user.organization.logoUrl,
        isActive: true,
      });
    }
  }, [user, activeTenant, setActiveTenant]);

  const switchTenant = async (newTenant: OrganizationSummary): Promise<void> => {
    setSwitching(true);
    try {
      // 1. Purge all React Query cached data to enforce boundary isolation
      await invalidateTenantQueries();

      // 2. Set new active tenant
      setActiveTenant(newTenant);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <TenantContext.Provider
      value={{
        activeTenant,
        availableTenants,
        isSwitching,
        switchTenant,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = (): TenantContextType => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

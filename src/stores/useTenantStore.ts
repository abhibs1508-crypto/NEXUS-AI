import { create } from 'zustand';
import { OrganizationSummary } from '../api/types';

interface TenantState {
  activeTenant: OrganizationSummary | null;
  availableTenants: OrganizationSummary[];
  isSwitching: boolean;

  setActiveTenant: (tenant: OrganizationSummary) => void;
  setAvailableTenants: (tenants: OrganizationSummary[]) => void;
  setSwitching: (switching: boolean) => void;
}

export const useTenantStore = create<TenantState>((set) => ({
  activeTenant: null,
  availableTenants: [],
  isSwitching: false,

  setActiveTenant: (tenant) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nexus_active_tenant', JSON.stringify(tenant));
      } catch {
        // Fallback
      }
    }
    set({ activeTenant: tenant });
  },

  setAvailableTenants: (tenants) => set({ availableTenants: tenants }),
  setSwitching: (isSwitching) => set({ isSwitching }),
}));

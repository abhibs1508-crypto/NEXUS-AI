'use client';

import React, { useState, useMemo } from 'react';
import { Building2, Plus } from 'lucide-react';
import { Dialog } from '../../shared/Dialog';
import { Button } from '../../shared/Button';
import { OrganizationSearch } from './OrganizationSearch';
import { RecentOrganizations } from './RecentOrganizations';
import { TenantPicker } from './TenantPicker';
import { OrganizationSummary } from '../../../api/types';
import { useTenantStore } from '../../../stores/useTenantStore';
import { useNotificationStore } from '../../../stores/useNotificationStore';
import { invalidateTenantQueries } from '../../../api/query-client';
import { shellObservability } from '../observability/shellObservability';

export interface OrganizationSwitcherProps {
  isOpen: boolean;
  onClose: () => void;
  onTenantSwitched?: (tenant: OrganizationSummary) => void;
}

export const OrganizationSwitcher: React.FC<OrganizationSwitcherProps> = ({
  isOpen,
  onClose,
  onTenantSwitched,
}) => {
  const { activeTenant, availableTenants, setActiveTenant, setSwitching } = useTenantStore();
  const { setNotifications } = useNotificationStore();
  const [search, setSearch] = useState('');

  // Fallback default sample tenants if none loaded yet
  const organizations: OrganizationSummary[] = useMemo(() => {
    if (availableTenants.length > 0) return availableTenants;
    return [
      {
        id: activeTenant?.id || 'org-acme-primary',
        name: activeTenant?.name || 'Acme Global Corporation',
        slug: activeTenant?.slug || 'acme-global',
        isActive: true,
      },
      {
        id: 'org-nexus-demo',
        name: 'Nexus AI Demonstration Tenant',
        slug: 'nexus-demo',
        isActive: true,
      },
      {
        id: 'org-euro-ops',
        name: 'Acme EMEA Operations Ltd',
        slug: 'acme-emea',
        isActive: true,
      },
    ];
  }, [availableTenants, activeTenant]);

  const filteredOrgs = useMemo(() => {
    if (!search.trim()) return organizations;
    const q = search.toLowerCase();
    return organizations.filter(
      (org) => org.name.toLowerCase().includes(q) || org.slug.toLowerCase().includes(q)
    );
  }, [organizations, search]);

  const recentOrgs = useMemo(() => {
    return organizations.slice(0, 2);
  }, [organizations]);

  const handleSelectTenant = async (tenant: OrganizationSummary) => {
    if (tenant.id === activeTenant?.id) {
      onClose();
      return;
    }

    setSwitching(true);
    try {
      // 1. Cancel in-flight queries and purge client cache completely (Tenant Safety Barrier)
      await invalidateTenantQueries();

      // 2. Clear tenant-specific notification state to prevent data leakage
      setNotifications([]);

      // 3. Update active tenant in state
      setActiveTenant(tenant);

      // 4. Log telemetry
      shellObservability.track({
        category: 'org_switch',
        action: 'tenant_switched_successfully',
        label: tenant.slug,
        metadata: { tenantId: tenant.id },
      });

      onTenantSwitched?.(tenant);
      onClose();
    } catch (error) {
      shellObservability.trackOrgSwitchError(tenant.id, error);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} size="md">
      <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]">
          <Building2 className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Switch Organization Workspace
          </h2>
          <p className="text-2xs text-[var(--text-secondary)]">
            Select a tenant workspace. Client caches will be safely purged on switch.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        <OrganizationSearch value={search} onChange={setSearch} />

        {!search && (
          <RecentOrganizations
            recentOrgs={recentOrgs}
            activeOrgId={activeTenant?.id}
            onSelect={handleSelectTenant}
          />
        )}

        <div>
          <div className="px-3 pb-1.5 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {search ? 'Matching Workspaces' : 'All Workspaces'}
          </div>
          <TenantPicker
            organizations={filteredOrgs}
            activeOrgId={activeTenant?.id}
            onSelect={handleSelectTenant}
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          onClick={() => {
            alert('Opening new organization onboarding flow (Platform Super Admin only)');
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Provision New Tenant</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
    </Dialog>
  );
};

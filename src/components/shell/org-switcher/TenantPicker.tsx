import React from 'react';
import { OrganizationSummary } from '../../../api/types';
import { OrganizationBadge } from './OrganizationBadge';

export interface TenantPickerProps {
  organizations: OrganizationSummary[];
  activeOrgId?: string;
  onSelect: (org: OrganizationSummary) => void;
  isLoading?: boolean;
}

export const TenantPicker: React.FC<TenantPickerProps> = ({
  organizations,
  activeOrgId,
  onSelect,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="py-4 text-center text-xs text-[var(--text-muted)]">
        Loading accessible organizations...
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className="py-6 text-center text-xs text-[var(--text-muted)]">
        No matching organizations found.
      </div>
    );
  }

  return (
    <div className="space-y-1 max-h-64 overflow-y-auto custom-scrollbar pr-1">
      {organizations.map((org) => (
        <div
          key={org.id}
          onClick={() => onSelect(org)}
          role="button"
          tabIndex={0}
          className="cursor-pointer"
        >
          <OrganizationBadge organization={org} isActive={org.id === activeOrgId} />
        </div>
      ))}
    </div>
  );
};

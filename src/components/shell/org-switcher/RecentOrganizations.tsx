import React from 'react';
import { History } from 'lucide-react';
import { OrganizationSummary } from '../../../api/types';
import { OrganizationBadge } from './OrganizationBadge';

export interface RecentOrganizationsProps {
  recentOrgs: OrganizationSummary[];
  activeOrgId?: string;
  onSelect: (org: OrganizationSummary) => void;
}

export const RecentOrganizations: React.FC<RecentOrganizationsProps> = ({
  recentOrgs,
  activeOrgId,
  onSelect,
}) => {
  if (recentOrgs.length === 0) return null;

  return (
    <div className="py-2">
      <div className="flex items-center gap-1.5 px-3 pb-1 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        <History className="h-3 w-3" />
        <span>Recent Workspaces</span>
      </div>
      <div className="space-y-1">
        {recentOrgs.map((org) => (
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
    </div>
  );
};

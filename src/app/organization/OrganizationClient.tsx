'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../components/shell';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { OrgStructureHero } from '../../components/hrms/OrgStructureHero';
import { OrgHierarchyView } from '../../components/hrms/OrgHierarchyView';
import { useOrganizationStructure } from '../../hooks/useOrganizationStructure';

export default function OrganizationClient() {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState('/organization');
  const { data: nodes = [], isLoading } = useOrganizationStructure();

  const totalHeadcount = nodes.reduce((acc, d) => acc + d.headcount, 0);

  return (
    <ProtectedRoute>
      <AppShell pathname={currentPath} onNavigate={setCurrentPath}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
          <OrgStructureHero
            totalNodes={nodes.length}
            maxDepth={3}
            totalHeadcount={totalHeadcount}
          />

          <OrgHierarchyView
            nodes={nodes}
            isLoading={isLoading}
            onSelectNode={(node) => {
              if (node.type === 'department') {
                router.push('/departments');
              } else {
                router.push('/teams');
              }
            }}
          />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

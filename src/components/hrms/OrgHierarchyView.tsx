'use client';

import React, { useState } from 'react';
import {
  Building2,
  Users,
  Layers,
  ChevronDown,
  ChevronRight,
  Search,
  UserCheck,
} from 'lucide-react';
import { OrganizationStructureNode } from '../../types/hrms.types';
import { Badge } from '../shared/Badge';
import { EmptyState } from '../shared/EmptyState';
import { cn } from '../../lib/utils';

export interface OrgHierarchyViewProps {
  nodes: OrganizationStructureNode[];
  onSelectNode?: (node: OrganizationStructureNode) => void;
  isLoading?: boolean;
  className?: string;
}

export const OrgHierarchyView: React.FC<OrgHierarchyViewProps> = ({
  nodes,
  onSelectNode,
  isLoading,
  className,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(() => {
    // Default expand all first level nodes
    return new Set(nodes.map((n) => n.id));
  });

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredNodes = nodes.filter((node) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const matchesSelf = node.name.toLowerCase().includes(term);
    const matchesChild = node.children?.some(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.leadName?.toLowerCase().includes(term)
    );
    return matchesSelf || matchesChild;
  });

  if (nodes.length === 0 && !isLoading) {
    return (
      <EmptyState
        title="No Organization Structure Recorded"
        message="Bootstrap departments and teams to visualize the organizational relationship hierarchy."
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 backdrop-blur-xl space-y-6',
        className
      )}
    >
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-amber-400" />
            <span>Structural Lineage & Pod Topology</span>
          </h2>
          <p className="text-xs text-slate-400">
            Expand divisions to inspect functional pods, designated team leads, and headcount density.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search hierarchy..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Tree View */}
      <div className="space-y-3 pt-2">
        {filteredNodes.map((dept) => {
          const isExpanded = expandedNodes.has(dept.id);
          const hasChildren = dept.children && dept.children.length > 0;

          return (
            <div
              key={dept.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)]/60 overflow-hidden transition-all duration-200"
            >
              {/* Department Row */}
              <div
                onClick={() => onSelectNode?.(dept)}
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3">
                  {hasChildren ? (
                    <button
                      onClick={(e) => toggleExpand(dept.id, e)}
                      className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  ) : (
                    <div className="w-6" />
                  )}

                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Building2 className="h-4 w-4" />
                  </div>

                  <div>
                    <span className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                      {dept.name}
                      <span className="text-2xs text-slate-400 font-normal">
                        ({dept.children?.length || 0} pods)
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant="accent" className="text-2xs font-mono">
                    <Users className="h-3 w-3 mr-1 inline" />
                    {dept.headcount} Staff
                  </Badge>
                </div>
              </div>

              {/* Children (Teams / Pods) */}
              {isExpanded && hasChildren && (
                <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-canvas)]/40 p-3 pl-12 space-y-2">
                  {dept.children?.map((team) => (
                    <div
                      key={team.id}
                      onClick={() => onSelectNode?.(team)}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-transparent hover:border-[var(--border-subtle)] hover:bg-white/[0.02] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-cyan-400/80" />
                        <div className="w-7 h-7 rounded-md bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                          <Layers className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-slate-200">
                            {team.name}
                          </div>
                          {team.leadName && (
                            <div className="text-2xs text-slate-400 flex items-center gap-1">
                              <UserCheck className="h-3 w-3 text-slate-500" />
                              <span>Lead: {team.leadName}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                        <Users className="h-3 w-3 text-slate-500" />
                        <span>{team.headcount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

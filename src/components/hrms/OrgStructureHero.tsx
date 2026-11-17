'use client';

import React from 'react';
import { Network, GitFork, Users, Sparkles } from 'lucide-react';
import { Badge } from '../shared/Badge';
import { cn } from '../../lib/utils';

export interface OrgStructureHeroProps {
  totalNodes: number;
  maxDepth?: number;
  totalHeadcount: number;
  className?: string;
}

export const OrgStructureHero: React.FC<OrgStructureHeroProps> = ({
  totalNodes,
  maxDepth = 3,
  totalHeadcount,
  className,
}) => {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 md:p-8 backdrop-blur-xl shadow-2xl glass-panel-3d',
        className
      )}
    >
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 rounded-full bg-gradient-to-bl from-amber-500/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="h-3 w-3" />
              <span>SPATIAL WORKFORCE ARCHITECTURE</span>
            </span>
            <Badge variant="info">Live Topology</Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
            Organization Structure & Hierarchy
          </h1>
          <p className="text-sm text-slate-400 max-w-xl">
            Interactive structural relationship model mapping reporting lines, sub-divisions, specialized pods, and workforce allocation across hubs.
          </p>
        </div>

        <div className="flex items-center gap-6 bg-[var(--surface-panel)]/80 p-3.5 rounded-xl border border-[var(--border-subtle)]">
          <div className="text-center px-2">
            <div className="text-xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
              <Network className="h-4 w-4 text-cyan-400" />
              <span>{totalNodes}</span>
            </div>
            <div className="text-2xs text-slate-400 font-medium">Divisions & Pods</div>
          </div>
          <div className="w-px h-8 bg-[var(--border-subtle)]" />
          <div className="text-center px-2">
            <div className="text-xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
              <GitFork className="h-4 w-4 text-amber-400" />
              <span>{maxDepth} Levels</span>
            </div>
            <div className="text-2xs text-slate-400 font-medium">Depth Tier</div>
          </div>
          <div className="w-px h-8 bg-[var(--border-subtle)]" />
          <div className="text-center px-2">
            <div className="text-xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
              <Users className="h-4 w-4 text-emerald-400" />
              <span>{totalHeadcount}</span>
            </div>
            <div className="text-2xs text-slate-400 font-medium">Distributed Nodes</div>
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import React from 'react';
import { Building2, Users, Layers, Plus, Sparkles } from 'lucide-react';
import { Button } from '../shared/Button';
import { Badge } from '../shared/Badge';
import { cn } from '../../lib/utils';

export interface DepartmentHeroProps {
  totalDepartments: number;
  totalEmployeesInDepts: number;
  activeTeamsCount: number;
  onCreateDepartment?: () => void;
  className?: string;
}

export const DepartmentHero: React.FC<DepartmentHeroProps> = ({
  totalDepartments,
  totalEmployeesInDepts,
  activeTeamsCount,
  onCreateDepartment,
  className,
}) => {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 md:p-8 backdrop-blur-xl shadow-2xl glass-panel-3d',
        className
      )}
    >
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 rounded-full bg-gradient-to-bl from-amber-500/10 via-orange-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Sparkles className="h-3 w-3" />
              <span>ORGANIZATIONAL HIERARCHY</span>
            </span>
            <Badge variant="success">Synchronized</Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
            Departments & Divisions
          </h1>
          <p className="text-sm text-slate-400 max-w-xl">
            Enterprise structural foundation governing business divisions, specialized cost centers, and cross-functional operational units.
          </p>
        </div>

        {/* Quick Snapshot Telemetry */}
        <div className="flex items-center gap-6 bg-[var(--surface-panel)]/80 p-3.5 rounded-xl border border-[var(--border-subtle)]">
          <div className="text-center px-2">
            <div className="text-xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
              <Building2 className="h-4 w-4 text-amber-400" />
              <span>{totalDepartments}</span>
            </div>
            <div className="text-2xs text-slate-400 font-medium">Departments</div>
          </div>
          <div className="w-px h-8 bg-[var(--border-subtle)]" />
          <div className="text-center px-2">
            <div className="text-xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
              <Layers className="h-4 w-4 text-cyan-400" />
              <span>{activeTeamsCount}</span>
            </div>
            <div className="text-2xs text-slate-400 font-medium">Active Teams</div>
          </div>
          <div className="w-px h-8 bg-[var(--border-subtle)]" />
          <div className="text-center px-2">
            <div className="text-xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
              <Users className="h-4 w-4 text-emerald-400" />
              <span>{totalEmployeesInDepts}</span>
            </div>
            <div className="text-2xs text-slate-400 font-medium">Total Staff</div>
          </div>
        </div>

        {onCreateDepartment && (
          <div className="w-full md:w-auto flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={onCreateDepartment}
              className="gap-1.5 shadow-lg shadow-amber-500/20 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Department</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

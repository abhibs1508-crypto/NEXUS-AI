'use client';

import React from 'react';
import {
  Mail,
  Calendar,
  Building2,
  Briefcase,
  Users,
  ShieldCheck,
  Edit3,
  Download,
  Phone,
  MessageSquare,
} from 'lucide-react';
import { Employee } from '../../types/hrms.types';
import { Badge } from '../shared/Badge';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface EmployeeProfileHeroProps {
  employee: Employee;
  onEdit?: () => void;
  onMessage?: () => void;
  onExport?: () => void;
  className?: string;
}

export const EmployeeProfileHero: React.FC<EmployeeProfileHeroProps> = ({
  employee,
  onEdit,
  onMessage,
  onExport,
  className,
}) => {
  const initials = `${employee.user?.firstName?.[0] || 'E'}${employee.user?.lastName?.[0] || 'M'}`;
  const fullName = `${employee.user?.firstName || ''} ${employee.user?.lastName || ''}`.trim() || 'Employee';

  const statusVariant =
    employee.status === 'ACTIVE'
      ? 'success'
      : employee.status === 'ON_LEAVE'
      ? 'warning'
      : employee.status === 'PROBATION'
      ? 'info'
      : 'danger';

  const formattedJoinDate = (() => {
    try {
      const d = new Date(employee.joiningDate);
      return isNaN(d.getTime()) ? 'Recent' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return 'Recent';
    }
  })();

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 md:p-8 backdrop-blur-xl shadow-2xl glass-panel-3d',
        className
      )}
    >
      {/* Background Neural Glow */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-gradient-to-bl from-amber-500/10 via-orange-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Avatar & Identity */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative group">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-tr from-amber-500/30 via-orange-500/20 to-amber-400/40 border-2 border-amber-500/40 flex items-center justify-center text-2xl md:text-3xl font-bold text-amber-200 shadow-lg shadow-amber-500/10">
              {initials}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[var(--surface-card)] flex items-center justify-center">
              <ShieldCheck className="h-3.5 w-3.5 text-white" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
                {fullName}
              </h1>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-amber-300">
                {employee.employeeCode}
              </span>
              <Badge variant={statusVariant}>{employee.status}</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 pt-0.5">
              <div className="flex items-center gap-1.5 font-medium text-slate-200">
                <Briefcase className="h-4 w-4 text-amber-400" />
                <span>{employee.designation?.title || 'Team Member'}</span>
              </div>
              <span className="text-slate-600">•</span>
              <div className="flex items-center gap-1.5 text-slate-300">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>{employee.department?.name || 'Unassigned'}</span>
              </div>
              {employee.team && (
                <>
                  <span className="text-slate-600">•</span>
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                    <Users className="h-3.5 w-3.5" />
                    <span>{employee.team.name}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-300">{employee.user?.email}</span>
              </div>
              {employee.user?.phone && (
                <>
                  <span className="text-slate-600">•</span>
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-500" />
                    <span className="text-slate-300">{employee.user.phone}</span>
                  </div>
                </>
              )}
              <span className="text-slate-600">•</span>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span>Joined {formattedJoinDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end pt-2 md:pt-0">
          {onMessage && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onMessage}
              className="gap-1.5"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>1:1 Sync</span>
            </Button>
          )}
          {onExport && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onExport}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Dossier</span>
            </Button>
          )}
          {onEdit && (
            <Button
              variant="primary"
              size="sm"
              onClick={onEdit}
              className="gap-1.5 shadow-lg shadow-amber-500/20"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

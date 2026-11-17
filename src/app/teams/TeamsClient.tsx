'use client';

import React, { useState } from 'react';
import { AppShell } from '../../components/shell';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import {
  EnterpriseDataPlatform,
  DataColumn,
} from '../../components/shared/EnterpriseDataPlatform';
import { Badge } from '../../components/shared/Badge';
import { Button } from '../../components/shared/Button';
import { Toast, ToastProps } from '../../components/shared/Toast';
import { useTeams, useCreateTeam, useDeleteTeam } from '../../hooks/useTeams';
import { useDepartments } from '../../hooks/useDepartments';
import { useEmployees } from '../../hooks/useEmployees';
import { Team } from '../../types/hrms.types';
import {
  Layers,
  Users,
  Building2,
  Calendar,
  Plus,
  X,
  CheckCircle2,
  UserCheck,
  Sparkles,
} from 'lucide-react';

export default function TeamsClient() {
  const [currentPath, setCurrentPath] = useState('/teams');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [teamLeadId, setTeamLeadId] = useState('');
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const { data: teamsData, isLoading } = useTeams({ limit: 100 });
  const { data: deptData } = useDepartments({ limit: 100 });
  const { data: empData } = useEmployees({ limit: 100 });

  const createMutation = useCreateTeam();
  const deleteMutation = useDeleteTeam();

  const teams: Team[] = teamsData?.items || [];
  const departments = deptData?.items || [];
  const employees = empData?.items || [];

  const columns: DataColumn<Team>[] = [
    {
      key: 'name',
      header: 'Team / Pod Name',
      pinned: true,
      width: '240px',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold text-slate-100">{row.name}</div>
            <div className="text-2xs text-slate-400 truncate max-w-xs">
              {row.description || 'Specialized operational pod'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-200">
          <Building2 className="h-3.5 w-3.5 text-amber-400" />
          <span>{row.department?.name || 'Unassigned'}</span>
        </div>
      ),
    },
    {
      key: 'teamLead',
      header: 'Designated Pod Lead',
      render: (row) => {
        if (!row.teamLead) return <span className="text-xs text-slate-500">Unassigned</span>;
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-200 font-medium">
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {row.teamLead.firstName} {row.teamLead.lastName}
            </span>
          </div>
        );
      },
    },
    {
      key: 'employees',
      header: 'Allocated Staff',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-mono">
          <Users className="h-3.5 w-3.5 text-cyan-400" />
          <span>{row.counts?.employees || 0} Staff</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => (
        <Badge variant={row.status === 'ACTIVE' ? 'success' : 'default'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row) => {
        const d = new Date(row.createdAt);
        return (
          <div className="flex items-center gap-1.5 text-2xs text-slate-400 font-mono">
            <Calendar className="h-3 w-3 text-slate-500" />
            <span>{isNaN(d.getTime()) ? '—' : d.toLocaleDateString()}</span>
          </div>
        );
      },
    },
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !departmentId) return;

    try {
      await createMutation.mutateAsync({
        name: teamName.trim(),
        departmentId,
        description: teamDesc.trim() || undefined,
        teamLeadId: teamLeadId || null,
        status: 'ACTIVE',
      });
      setIsCreateOpen(false);
      setTeamName('');
      setTeamDesc('');
      setDepartmentId('');
      setTeamLeadId('');
      setActiveToast({ message: 'Team successfully chartered and registered', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to create team', type: 'error' });
    }
  };

  const handleDelete = async (teamId: string) => {
    try {
      await deleteMutation.mutateAsync(teamId);
      setActiveToast({ message: 'Team disbanded and unlinked', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to delete team', type: 'error' });
    }
  };

  return (
    <ProtectedRoute>
      <AppShell pathname={currentPath} onNavigate={setCurrentPath}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
          {/* Header Action Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] backdrop-blur-xl">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Sparkles className="h-3 w-3" />
                  <span>FUNCTIONAL POD REGISTRY</span>
                </span>
                <Badge variant="info">{teams.length} Teams</Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
                Teams & Functional Pods
              </h1>
              <p className="text-sm text-slate-400">
                Operational delivery units, project squads, and cross-functional teams mapped across departments.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <Button
                variant="primary"
                onClick={() => setIsCreateOpen(true)}
                className="gap-2 shadow-lg shadow-cyan-500/20 w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Charter New Team</span>
              </Button>
            </div>
          </div>

          {/* Teams Table */}
          <EnterpriseDataPlatform
            title="Operational Team Registry"
            subtitle="Catalog of cross-functional delivery units and specialized engineering squads"
            columns={columns}
            data={teams}
            keyExtractor={(row) => row.id}
            isLoading={isLoading}
            searchPlaceholder="Filter teams by name or department (⌘F)..."
            rowActions={[
              {
                label: 'Disband Team',
                onClick: (row) => handleDelete(row.id),
              },
            ]}
          />

          {/* Create Team Modal */}
          {isCreateOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Layers className="h-5 w-5 text-cyan-400" />
                    <span>Charter New Team / Pod</span>
                  </h3>
                  <button
                    onClick={() => setIsCreateOpen(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Team / Pod Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Distributed Infrastructure Squad"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Parent Department <span className="text-rose-400">*</span>
                    </label>
                    <select
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                      required
                    >
                      <option value="">Select Department...</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Team Lead (Optional)
                    </label>
                    <select
                      value={teamLeadId}
                      onChange={(e) => setTeamLeadId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">Select Team Lead...</option>
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.user?.firstName} {e.user?.lastName} ({e.employeeCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Operational Description
                    </label>
                    <textarea
                      placeholder="Describe pod mission and domain deliverables..."
                      value={teamDesc}
                      onChange={(e) => setTeamDesc(e.target.value)}
                      rows={3}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setIsCreateOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={createMutation.isPending}
                      className="gap-1.5 shadow-lg shadow-cyan-500/20"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Charter Team</span>
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Toast Notification */}
          {activeToast && (
            <div className="fixed bottom-6 right-6 z-50">
              <Toast
                id="team-toast"
                title="Team Registry"
                type={activeToast.type}
                message={activeToast.message}
                onClose={() => setActiveToast(null)}
              />
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

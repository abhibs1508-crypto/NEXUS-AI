'use client';

import React, { useState } from 'react';
import { AppShell } from '../../components/shell';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import {
  EnterpriseDataPlatform,
  DataColumn,
} from '../../components/shared/EnterpriseDataPlatform';
import { DepartmentHero } from '../../components/hrms/DepartmentHero';
import { Badge } from '../../components/shared/Badge';
import { Button } from '../../components/shared/Button';
import { Toast, ToastProps } from '../../components/shared/Toast';
import {
  useDepartments,
  useCreateDepartment,
  useDeleteDepartment,
} from '../../hooks/useDepartments';
import { Department } from '../../types/hrms.types';
import {
  Building2,
  Users,
  Layers,
  Calendar,
  X,
  CheckCircle2,
} from 'lucide-react';

export default function DepartmentsClient() {
  const [currentPath, setCurrentPath] = useState('/departments');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');
  const [newDeptParent, setNewDeptParent] = useState('');
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const { data: deptData, isLoading } = useDepartments({ limit: 100 });
  const createMutation = useCreateDepartment();
  const deleteMutation = useDeleteDepartment();

  const departments: Department[] = deptData?.items || [];

  const totalEmployeesInDepts = departments.reduce((acc, d) => acc + (d.counts?.employees || 0), 0);
  const totalTeamsInDepts = departments.reduce((acc, d) => acc + (d.counts?.teams || 0), 0);

  const columns: DataColumn<Department>[] = [
    {
      key: 'name',
      header: 'Department / Division',
      pinned: true,
      width: '260px',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold text-slate-100">{row.name}</div>
            <div className="text-2xs text-slate-400 truncate max-w-xs">
              {row.description || 'Core organizational business division'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'parent',
      header: 'Parent Division',
      render: (row) => (
        <span className="text-xs text-slate-300">
          {row.parentDepartment?.name || 'Top-Level Division'}
        </span>
      ),
    },
    {
      key: 'teams',
      header: 'Active Teams / Pods',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-mono">
          <Layers className="h-3.5 w-3.5 text-cyan-400" />
          <span>{row.counts?.teams || 0}</span>
        </div>
      ),
    },
    {
      key: 'employees',
      header: 'Assigned Staff',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-mono">
          <Users className="h-3.5 w-3.5 text-emerald-400" />
          <span>{row.counts?.employees || 0} Staff</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Operational Status',
      sortable: true,
      render: (row) => (
        <Badge variant={row.status === 'ACTIVE' ? 'success' : 'default'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Established',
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
    if (!newDeptName.trim()) return;

    try {
      await createMutation.mutateAsync({
        name: newDeptName.trim(),
        description: newDeptDesc.trim() || undefined,
        parentDepartmentId: newDeptParent || null,
        status: 'ACTIVE',
      });
      setIsCreateOpen(false);
      setNewDeptName('');
      setNewDeptDesc('');
      setNewDeptParent('');
      setActiveToast({ message: 'Department successfully established', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to create department', type: 'error' });
    }
  };

  const handleDelete = async (deptId: string) => {
    try {
      await deleteMutation.mutateAsync(deptId);
      setActiveToast({ message: 'Department retired from organizational registry', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to delete department', type: 'error' });
    }
  };

  return (
    <ProtectedRoute>
      <AppShell pathname={currentPath} onNavigate={setCurrentPath}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
          {/* Department Hero */}
          <DepartmentHero
            totalDepartments={departments.length}
            totalEmployeesInDepts={totalEmployeesInDepts}
            activeTeamsCount={totalTeamsInDepts}
            onCreateDepartment={() => setIsCreateOpen(true)}
          />

          {/* Department Directory Table */}
          <EnterpriseDataPlatform
            title="Enterprise Department Registry"
            subtitle="Authoritative directory of organizational business divisions and functional units"
            columns={columns}
            data={departments}
            keyExtractor={(row) => row.id}
            isLoading={isLoading}
            searchPlaceholder="Filter departments by name or description (⌘F)..."
            rowActions={[
              {
                label: 'Decommission Division',
                onClick: (row) => handleDelete(row.id),
              },
            ]}
          />

          {/* Create Department Modal */}
          {isCreateOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-amber-400" />
                    <span>Establish New Department</span>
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
                      Department Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Applied AI Research"
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Parent Division (Optional)
                    </label>
                    <select
                      value={newDeptParent}
                      onChange={(e) => setNewDeptParent(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="">Top-Level Division (No Parent)</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Operational Description
                    </label>
                    <textarea
                      placeholder="Describe the mandate and core responsibilities of this unit..."
                      value={newDeptDesc}
                      onChange={(e) => setNewDeptDesc(e.target.value)}
                      rows={3}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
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
                      className="gap-1.5 shadow-lg shadow-amber-500/20"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Establish Division</span>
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
                id="dept-toast"
                title="Department Registry"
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

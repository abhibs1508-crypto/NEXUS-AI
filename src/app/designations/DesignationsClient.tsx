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
import {
  useDesignations,
  useCreateDesignation,
  useDeleteDesignation,
} from '../../hooks/useDesignations';
import { Designation } from '../../types/hrms.types';
import {
  Award,
  Users,
  Plus,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export default function DesignationsClient() {
  const [currentPath, setCurrentPath] = useState('/designations');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<number>(1);
  const [desc, setDesc] = useState('');
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const { data: desigData, isLoading } = useDesignations({ limit: 100 });
  const createMutation = useCreateDesignation();
  const deleteMutation = useDeleteDesignation();

  const designations: Designation[] = desigData?.items || [];

  const columns: DataColumn<Designation>[] = [
    {
      key: 'title',
      header: 'Designation Title',
      pinned: true,
      width: '240px',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Award className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold text-slate-100">{row.title}</div>
            <div className="text-2xs text-slate-400 truncate max-w-xs">
              {row.description || 'Organizational role classification'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'level',
      header: 'Seniority Level',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
          Level {row.level}
        </span>
      ),
    },
    {
      key: 'careerBand',
      header: 'Career Band',
      render: (row) => {
        const band =
          row.level >= 8
            ? 'Executive / C-Suite'
            : row.level >= 6
            ? 'Director / Principal'
            : row.level >= 4
            ? 'Staff / Lead'
            : 'Individual Contributor';
        return <span className="text-xs text-slate-300">{band}</span>;
      },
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
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        level: Number(level) || 1,
        description: desc.trim() || undefined,
      });
      setIsCreateOpen(false);
      setTitle('');
      setLevel(1);
      setDesc('');
      setActiveToast({ message: 'Designation registered in corporate taxonomy', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to create designation', type: 'error' });
    }
  };

  const handleDelete = async (desigId: string) => {
    try {
      await deleteMutation.mutateAsync(desigId);
      setActiveToast({ message: 'Designation removed from catalog', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to delete designation', type: 'error' });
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
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="h-3 w-3" />
                  <span>ROLE & TAXONOMY CATALOG</span>
                </span>
                <Badge variant="accent">{designations.length} Roles</Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
                Designations & Career Bands
              </h1>
              <p className="text-sm text-slate-400">
                Authoritative corporate career matrix, level ladders, and compensation band classifications.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <Button
                variant="primary"
                onClick={() => setIsCreateOpen(true)}
                className="gap-2 shadow-lg shadow-amber-500/20 w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Define Designation</span>
              </Button>
            </div>
          </div>

          {/* Designations Table */}
          <EnterpriseDataPlatform
            title="Corporate Role Taxonomy"
            subtitle="Catalog of standardized designations, levels, and career bands across departments"
            columns={columns}
            data={designations}
            keyExtractor={(row) => row.id}
            isLoading={isLoading}
            searchPlaceholder="Filter designations by title or level (⌘F)..."
            rowActions={[
              {
                label: 'Remove Designation',
                onClick: (row) => handleDelete(row.id),
              },
            ]}
          />

          {/* Create Designation Modal */}
          {isCreateOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Award className="h-5 w-5 text-amber-400" />
                    <span>Define Corporate Designation</span>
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
                      Designation Title <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Principal Distributed Systems Architect"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Seniority Level (1 to 10) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={level}
                      onChange={(e) => setLevel(Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Role Description & Responsibilities
                    </label>
                    <textarea
                      placeholder="Summary of core expectations for this career level..."
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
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
                      <span>Define Designation</span>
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
                id="desig-toast"
                title="Taxonomy Registry"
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

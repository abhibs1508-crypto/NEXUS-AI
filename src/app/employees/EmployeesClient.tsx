'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../components/shell';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import {
  EnterpriseDataPlatform,
  DataColumn,
  SavedView,
} from '../../components/shared/EnterpriseDataPlatform';
import { Badge } from '../../components/shared/Badge';
import { Button } from '../../components/shared/Button';
import { Toast, ToastProps } from '../../components/shared/Toast';
import { useEmployees, useDeleteEmployee } from '../../hooks/useEmployees';
import { Employee } from '../../types/hrms.types';
import {
  UserPlus,
  Building2,
  Calendar,
  Briefcase,
  Eye,
  Sparkles,
} from 'lucide-react';

export default function EmployeesClient() {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState('/employees');
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const { data: employeesData, isLoading } = useEmployees({ limit: 100 });
  const deleteMutation = useDeleteEmployee();

  const employees: Employee[] = employeesData?.items || [];

  const columns: DataColumn<Employee>[] = [
    {
      key: 'employeeCode',
      header: 'Employee ID',
      pinned: true,
      width: '140px',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
          {row.employeeCode}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Full Name & Email',
      pinned: true,
      width: '240px',
      sortable: true,
      render: (row) => {
        const initials = `${row.user?.firstName?.[0] || 'E'}${row.user?.lastName?.[0] || 'M'}`;
        const name = `${row.user?.firstName || ''} ${row.user?.lastName || ''}`.trim() || 'Employee';
        return (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500/20 to-orange-500/30 border border-amber-500/30 flex items-center justify-center text-xs font-semibold text-amber-300">
              {initials}
            </div>
            <div>
              <div
                onClick={() => router.push(`/employees/${row.id}`)}
                className="font-medium text-slate-100 hover:text-amber-400 cursor-pointer transition-colors"
              >
                {name}
              </div>
              <div className="text-xs text-slate-400">{row.user?.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-slate-200 text-sm">
          <Building2 className="h-3.5 w-3.5 text-slate-400" />
          <span>{row.department?.name || 'Unassigned'}</span>
        </div>
      ),
    },
    {
      key: 'team',
      header: 'Team / Pod',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-300">{row.team?.name || '—'}</span>
      ),
    },
    {
      key: 'designation',
      header: 'Designation',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-200">
          <Briefcase className="h-3.5 w-3.5 text-amber-400/80" />
          <span>{row.designation?.title || 'Staff Member'}</span>
        </div>
      ),
    },
    {
      key: 'manager',
      header: 'Direct Manager',
      render: (row) => {
        if (!row.manager) return <span className="text-xs text-slate-500">—</span>;
        return (
          <span className="text-xs text-slate-300">
            {row.manager.firstName} {row.manager.lastName}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Employment Status',
      sortable: true,
      render: (row) => {
        const variant =
          row.status === 'ACTIVE'
            ? 'success'
            : row.status === 'ON_LEAVE'
            ? 'warning'
            : row.status === 'PROBATION'
            ? 'info'
            : 'danger';
        return <Badge variant={variant}>{row.status}</Badge>;
      },
    },
    {
      key: 'joiningDate',
      header: 'Join Date',
      sortable: true,
      render: (row) => {
        const d = new Date(row.joiningDate);
        const formatted = isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            <span>{formatted}</span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            className="text-xs h-7 px-2.5 gap-1"
            onClick={() => router.push(`/employees/${row.id}`)}
          >
            <Eye className="h-3 w-3" />
            <span>View</span>
          </Button>
        </div>
      ),
    },
  ];

  const savedViews: SavedView<Employee>[] = [
    {
      id: 'all',
      name: `All Employees (${employees.length})`,
    },
    {
      id: 'active',
      name: 'Active Staff',
      filterFn: (row) => row.status === 'ACTIVE',
    },
    {
      id: 'on-leave-probation',
      name: 'On Leave / Probation',
      filterFn: (row) => row.status === 'ON_LEAVE' || row.status === 'PROBATION',
    },
  ];

  const handleDelete = async (employeeId: string) => {
    try {
      await deleteMutation.mutateAsync(employeeId);
      setActiveToast({ message: 'Employee record decommissioned', type: 'success' });
    } catch {
      setActiveToast({ message: 'Failed to decommission employee record', type: 'error' });
    }
  };

  const handleExportCsv = () => {
    if (employees.length === 0) return;
    const headers = ['EmployeeCode', 'FirstName', 'LastName', 'Email', 'Department', 'Team', 'Designation', 'Status', 'JoiningDate'];
    const rows = employees.map((e) => [
      e.employeeCode,
      e.user?.firstName || '',
      e.user?.lastName || '',
      e.user?.email || '',
      e.department?.name || '',
      e.team?.name || '',
      e.designation?.title || '',
      e.status,
      e.joiningDate,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((f) => `"${f}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nexus_workforce_directory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setActiveToast({ message: 'Workforce Directory exported to CSV', type: 'success' });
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
                  <span>HRMS CORE PLATFORM</span>
                </span>
                <Badge variant="accent">{employees.length} Records</Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
                Workforce Directory
              </h1>
              <p className="text-sm text-slate-400">
                Authoritative multi-tenant employee registry synchronizing departmental placement, designations, and organizational identity.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <Button
                variant="primary"
                onClick={() => router.push('/employees/new')}
                className="gap-2 shadow-lg shadow-amber-500/20 w-full sm:w-auto"
              >
                <UserPlus className="h-4 w-4" />
                <span>Add Employee</span>
              </Button>
            </div>
          </div>

          {/* Enterprise Data Platform Table 3.0 */}
          <EnterpriseDataPlatform
            title="Enterprise Employee Registry"
            subtitle="Searchable directory with real-time operational filters and saved perspectives"
            columns={columns}
            data={employees}
            keyExtractor={(row) => row.id}
            savedViews={savedViews}
            isLoading={isLoading}
            searchPlaceholder="Filter workforce by ID, name, email, department, or title (⌘F)..."
            rowActions={[
              {
                label: 'View Full Profile',
                onClick: (row) => router.push(`/employees/${row.id}`),
              },
              {
                label: 'Decommission Record',
                onClick: (row) => handleDelete(row.id),
              },
            ]}
            bulkActions={[
              {
                label: 'Export Selected to Dossier',
                variant: 'secondary',
                onClick: (selected) => {
                  setActiveToast({
                    message: `Compiled dossier archive for ${selected.length} employees`,
                    type: 'info',
                  });
                },
              },
            ]}
            onExportCsv={handleExportCsv}
          />

          {/* Toast Notification */}
          {activeToast && (
            <div className="fixed bottom-6 right-6 z-50">
              <Toast
                id="employee-toast"
                title="Workforce Notification"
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

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../../components/shell';
import { ProtectedRoute } from '../../../components/auth/ProtectedRoute';
import { EmployeeProfileHero } from '../../../components/hrms/EmployeeProfileHero';
import { LoadingState } from '../../../components/shared/LoadingState';
import { ErrorState } from '../../../components/shared/ErrorState';
import { EmptyState } from '../../../components/shared/EmptyState';
import { Badge } from '../../../components/shared/Badge';
import { Button } from '../../../components/shared/Button';
import { Toast, ToastProps } from '../../../components/shared/Toast';
import { useEmployee, useEmployeeReportingTree } from '../../../hooks/useEmployees';
import {
  User,
  Briefcase,
  Building2,
  FileText,
  Award,
  TrendingUp,
  Clock,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Users,
} from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface EmployeeProfileClientProps {
  id: string;
}

export type ProfileTab =
  | 'overview'
  | 'employment'
  | 'organization'
  | 'manager'
  | 'documents'
  | 'learning'
  | 'performance'
  | 'attendance';

export default function EmployeeProfileClient({ id }: EmployeeProfileClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const { data: employee, isLoading, isError, error, refetch } = useEmployee(id);
  const { data: reportingTree } = useEmployeeReportingTree(id);

  if (isLoading) {
    return (
      <ProtectedRoute>
        <AppShell pathname="/employees">
          <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center items-center">
            <LoadingState label="Retrieving Employee Identity & Personnel Dossier..." />
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  if (isError || !employee) {
    return (
      <ProtectedRoute>
        <AppShell pathname="/employees">
          <div className="max-w-7xl mx-auto px-4 py-16">
            <ErrorState
              title="Employee Profile Unavailable"
              message={error?.message || 'Could not locate employee record in authoritative tenant registry.'}
              onRetry={refetch}
            />
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'employment', label: 'Employment', icon: Briefcase },
    { id: 'organization', label: 'Organization', icon: Building2 },
    { id: 'manager', label: 'Manager & Tree', icon: Users },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'learning', label: 'Skills & Learning', icon: Award },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'attendance', label: 'Attendance', icon: Clock },
  ];

  return (
    <ProtectedRoute>
      <AppShell pathname="/employees">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-300">
          {/* Back Navigation */}
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push('/employees')}
              className="gap-1.5 text-xs text-slate-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Directory</span>
            </Button>
          </div>

          {/* Hero Component (Design System 3.0) */}
          <EmployeeProfileHero
            employee={employee}
            onEdit={() => {
              setActiveToast({ message: 'Opened Personnel Editing Drawer', type: 'info' });
            }}
            onMessage={() => {
              setActiveToast({ message: 'Dispatched 1:1 sync invitation to employee calendar', type: 'success' });
            }}
            onExport={() => {
              setActiveToast({ message: `Exported personnel dossier for ${employee.employeeCode}`, type: 'success' });
            }}
          />

          {/* Tab Navigation */}
          <div className="flex items-center gap-1 border-b border-[var(--border-subtle)] overflow-x-auto pb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as ProfileTab)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap',
                    isActive
                      ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-amber-400' : 'text-slate-500')} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-4">
                  <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <User className="h-4 w-4 text-amber-400" />
                    <span>Personnel Snapshot</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                      <div className="text-slate-400">Legal Name</div>
                      <div className="font-medium text-slate-200">
                        {employee.user?.firstName} {employee.user?.lastName}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                      <div className="text-slate-400">Work Email</div>
                      <div className="font-medium text-slate-200">{employee.user?.email}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                      <div className="text-slate-400">Employee Identifier</div>
                      <div className="font-mono text-amber-300">{employee.employeeCode}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                      <div className="text-slate-400">Assigned Department</div>
                      <div className="font-medium text-slate-200">{employee.department?.name || 'Unassigned'}</div>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-4">
                  <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <Award className="h-4 w-4 text-cyan-400" />
                    <span>Verified Skills & Competencies</span>
                  </h3>
                  {employee.skills && employee.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {employee.skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-xs text-slate-200"
                        >
                          <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                          <span>{skill.skillName}</span>
                          <span className="text-2xs text-slate-500 font-mono">({skill.skillLevel})</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 italic">No skill tags registered yet.</div>
                  )}
                </div>
              </div>

              {/* Sidebar Quick Stats */}
              <div className="space-y-6">
                <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-4">
                  <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <Users className="h-4 w-4 text-amber-400" />
                    <span>Reporting Placement</span>
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="text-slate-400">Direct Manager</div>
                      <div className="font-medium text-slate-200 mt-0.5">
                        {employee.manager ? `${employee.manager.firstName} ${employee.manager.lastName}` : 'Direct to C-Suite / Executive'}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                      <div className="text-slate-400">Direct Reports</div>
                      <div className="font-medium text-slate-200 mt-0.5">
                        {employee.directReportsCount ?? 0} Personnel
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                      <div className="text-slate-400">Employment Model</div>
                      <div className="font-medium text-slate-200 mt-0.5">{employee.employmentType}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EMPLOYMENT */}
          {activeTab === 'employment' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <h3 className="text-sm font-semibold text-slate-100">Employment Contract & Terms</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                  <div className="text-slate-400">Contract Type</div>
                  <div className="font-semibold text-slate-200">{employee.employmentType}</div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                  <div className="text-slate-400">Official Joining Date</div>
                  <div className="font-semibold text-slate-200 font-mono">
                    {new Date(employee.joiningDate).toLocaleDateString()}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1">
                  <div className="text-slate-400">Tenure Status</div>
                  <div className="font-semibold text-slate-200">
                    <Badge variant={employee.status === 'ACTIVE' ? 'success' : 'warning'}>
                      {employee.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORGANIZATION */}
          {activeTab === 'organization' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <h3 className="text-sm font-semibold text-slate-100">Departmental & Pod Topology</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Building2 className="h-4 w-4 text-amber-400" />
                    <span>Assigned Department</span>
                  </div>
                  <div className="text-base font-semibold text-slate-100">
                    {employee.department?.name || 'Unassigned'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Users className="h-4 w-4 text-cyan-400" />
                    <span>Assigned Pod / Team</span>
                  </div>
                  <div className="text-base font-semibold text-slate-100">
                    {employee.team?.name || 'Cross-Functional / Core'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MANAGER & REPORTING TREE */}
          {activeTab === 'manager' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <h3 className="text-sm font-semibold text-slate-100">Hierarchy & Chain of Command</h3>
              {reportingTree?.managerChain && reportingTree.managerChain.length > 0 ? (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400 mb-2">Upward Management Chain:</div>
                  {reportingTree.managerChain.map((mgr: any, idx: number) => (
                    <div
                      key={mgr.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-xs text-slate-200"
                    >
                      <span className="font-mono text-slate-500">Tier {idx + 1}</span>
                      <span className="font-semibold text-amber-300">{mgr.firstName} {mgr.lastName}</span>
                      <span className="text-slate-400">({mgr.designationTitle || 'Manager'})</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-400">
                  {employee.manager ? (
                    <div>Direct Manager: {employee.manager.firstName} {employee.manager.lastName} ({employee.manager.employeeCode})</div>
                  ) : (
                    <div>No upper manager designated (Executive Node).</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-100">Personnel Dossier Documents</h3>
                <Button size="sm" variant="secondary" className="gap-1 text-xs">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Upload Document</span>
                </Button>
              </div>
              {employee.documents && employee.documents.length > 0 ? (
                <div className="space-y-2">
                  {employee.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-amber-400" />
                        <span className="font-medium text-slate-200">{doc.documentType}</span>
                        <span className="text-2xs text-slate-500">({doc.fileName || 'Verified File'})</span>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-400 hover:text-amber-300 flex items-center gap-1 text-xs"
                      >
                        <span>View</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No Documents Uploaded"
                  message="No personnel contracts, identity verifications, or certifications on file."
                />
              )}
            </div>
          )}

          {/* TAB 6: LEARNING */}
          {activeTab === 'learning' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <h3 className="text-sm font-semibold text-slate-100">Upskilling & Skill Index</h3>
              {employee.skills && employee.skills.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {employee.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3.5 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] space-y-1"
                    >
                      <div className="text-xs font-semibold text-slate-200">{skill.skillName}</div>
                      <div className="flex items-center justify-between text-2xs">
                        <span className="text-slate-400">Mastery</span>
                        <Badge variant="info">{skill.skillLevel}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Skill Records Pending"
                  message="Employee has not completed any registered skills assessments yet."
                />
              )}
            </div>
          )}

          {/* TAB 7: PERFORMANCE */}
          {activeTab === 'performance' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <h3 className="text-sm font-semibold text-slate-100">Review Trajectory & 9-Box Standing</h3>
              <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-200">Current Standing</div>
                  <div className="text-2xs text-slate-400">Quarterly performance baseline tracking</div>
                </div>
                <Badge variant="success">Tier-1 High Performer</Badge>
              </div>
            </div>
          )}

          {/* TAB 8: ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
              <h3 className="text-sm font-semibold text-slate-100">Attendance Log & Leave Utilization</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                  <div className="text-slate-400">Attendance Rate</div>
                  <div className="text-xl font-bold text-emerald-400 mt-1">98.2%</div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                  <div className="text-slate-400">Available Annual Leave</div>
                  <div className="text-xl font-bold text-slate-100 mt-1">16 Days</div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                  <div className="text-slate-400">Sick Leave Balance</div>
                  <div className="text-xl font-bold text-slate-100 mt-1">8 Days</div>
                </div>
              </div>
            </div>
          )}

          {/* Toast Notification */}
          {activeToast && (
            <div className="fixed bottom-6 right-6 z-50">
              <Toast
                id="profile-toast"
                title="Action Triggered"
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

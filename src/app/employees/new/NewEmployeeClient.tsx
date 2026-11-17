'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '../../../components/shell';
import { ProtectedRoute } from '../../../components/auth/ProtectedRoute';
import { Button } from '../../../components/shared/Button';
import { Badge } from '../../../components/shared/Badge';
import { Toast, ToastProps } from '../../../components/shared/Toast';
import { useCreateEmployee, useEmployees } from '../../../hooks/useEmployees';
import { useDepartments } from '../../../hooks/useDepartments';
import { useTeams } from '../../../hooks/useTeams';
import { useDesignations } from '../../../hooks/useDesignations';
import {
  User,
  Briefcase,
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { EmploymentType, EmployeeStatus } from '../../../types/hrms.types';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  joiningDate: string;
  departmentId: string;
  teamId: string;
  designationId: string;
  managerId: string;
}

const INITIAL_FORM: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  employmentType: 'FULL_TIME',
  status: 'ACTIVE',
  joiningDate: new Date().toISOString().slice(0, 10),
  departmentId: '',
  teamId: '',
  designationId: '',
  managerId: '',
};

const DRAFT_KEY = 'nexus_new_employee_draft';

export default function NewEmployeeClient() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeToast, setActiveToast] = useState<{ message: string; type: ToastProps['type'] } | null>(null);

  const createMutation = useCreateEmployee();
  const { data: deptData } = useDepartments({ limit: 100 });
  const { data: teamData } = useTeams({ limit: 100 });
  const { data: desigData } = useDesignations({ limit: 100 });
  const { data: managerData } = useEmployees({ limit: 100 });

  // Load draft from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setForm(parsed);
      }
    } catch {}
  }, []);

  // Autosave to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {}
  }, [form]);

  const validateStep = (currentStep: number): boolean => {
    const errs: Record<string, string> = {};

    if (currentStep === 1) {
      if (!form.firstName.trim()) errs.firstName = 'First name is required';
      if (!form.lastName.trim()) errs.lastName = 'Last name is required';
      if (!form.email.trim()) {
        errs.email = 'Email address is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errs.email = 'Valid corporate email address required';
      }
    } else if (currentStep === 2) {
      if (!form.joiningDate) errs.joiningDate = 'Joining date is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleClearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setForm(INITIAL_FORM);
    setStep(1);
    setActiveToast({ message: 'Draft cleared', type: 'info' });
  };

  const handleSubmit = async () => {
    try {
      await createMutation.mutateAsync({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        joiningDate: form.joiningDate,
        employmentType: form.employmentType,
        status: form.status,
        departmentId: form.departmentId || null,
        teamId: form.teamId || null,
        designationId: form.designationId || null,
        managerId: form.managerId || null,
      });

      localStorage.removeItem(DRAFT_KEY);
      setActiveToast({ message: 'Employee successfully enrolled into Workforce Operating System', type: 'success' });
      setTimeout(() => {
        router.push('/employees');
      }, 1000);
    } catch (err: any) {
      setActiveToast({
        message: err?.response?.data?.message || err?.message || 'Failed to create employee record',
        type: 'error',
      });
    }
  };

  const steps = [
    { num: 1, title: 'Personal Info', desc: 'Identity & Contact', icon: User },
    { num: 2, title: 'Employment', desc: 'Contract & Status', icon: Briefcase },
    { num: 3, title: 'Org Placement', desc: 'Department & Pod', icon: Building2 },
    { num: 4, title: 'Review & Create', desc: 'Audit & Enroll', icon: CheckCircle2 },
  ];

  return (
    <ProtectedRoute>
      <AppShell pathname="/employees">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-300">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] backdrop-blur-xl">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="h-3 w-3" />
                  <span>FORMS 3.0 ENGINE</span>
                </span>
                <Badge variant="accent">Step {step} of 4</Badge>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-100">
                Enroll New Workforce Member
              </h1>
              <p className="text-xs text-slate-400">
                Authoritative personnel enrollment wizard with draft recovery and schema validation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleClearDraft}
                className="gap-1.5 text-xs text-slate-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Draft</span>
              </Button>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {steps.map((s) => {
              const isDone = step > s.num;
              const isCurrent = step === s.num;
              return (
                <div
                  key={s.num}
                  className={cn(
                    'p-3.5 rounded-xl border transition-all flex items-center gap-3',
                    isCurrent
                      ? 'border-amber-400/80 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                      : isDone
                      ? 'border-emerald-500/40 bg-emerald-500/5 text-slate-300'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-slate-500'
                  )}
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs',
                      isCurrent
                        ? 'bg-amber-400 text-slate-950'
                        : isDone
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white/5 text-slate-400'
                    )}
                  >
                    {isDone ? <CheckCircle2 className="h-4 w-4" /> : s.num}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-200">{s.title}</div>
                    <div className="text-2xs text-slate-400">{s.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Step Form Container */}
          <div className="p-8 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-6">
            {/* STEP 1: PERSONAL INFORMATION */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <User className="h-4 w-4 text-amber-400" />
                  <span>Personal & Contact Information</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      First Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Elena"
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    {errors.firstName && (
                      <span className="text-2xs text-rose-400 mt-1 block">{errors.firstName}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Last Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rostova"
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    {errors.lastName && (
                      <span className="text-2xs text-rose-400 mt-1 block">{errors.lastName}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Corporate Work Email <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. elena.rostova@nexus-ai.io"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    {errors.email && (
                      <span className="text-2xs text-rose-400 mt-1 block">{errors.email}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Contact Phone (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. +1 (555) 349-2041"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: EMPLOYMENT INFORMATION */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-amber-400" />
                  <span>Employment Contract & Tenure</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Employment Type
                    </label>
                    <select
                      value={form.employmentType}
                      onChange={(e) => setForm({ ...form, employmentType: e.target.value as EmploymentType })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="FULL_TIME">Full Time</option>
                      <option value="PART_TIME">Part Time</option>
                      <option value="CONTRACT">Contractor</option>
                      <option value="INTERN">Intern</option>
                      <option value="CONSULTANT">Consultant</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as EmployeeStatus })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="PROBATION">Probation</option>
                      <option value="ON_LEAVE">On Leave</option>
                      <option value="NOTICE_PERIOD">Notice Period</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Official Joining Date <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="date"
                      value={form.joiningDate}
                      onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                    {errors.joiningDate && (
                      <span className="text-2xs text-rose-400 mt-1 block">{errors.joiningDate}</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: ORGANIZATION PLACEMENT */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-amber-400" />
                  <span>Organizational Alignment & Placement</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Department
                    </label>
                    <select
                      value={form.departmentId}
                      onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="">Select Department...</option>
                      {deptData?.items?.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Team / Pod
                    </label>
                    <select
                      value={form.teamId}
                      onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="">Select Team / Pod...</option>
                      {teamData?.items?.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Designation / Role Title
                    </label>
                    <select
                      value={form.designationId}
                      onChange={(e) => setForm({ ...form, designationId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="">Select Designation...</option>
                      {desigData?.items?.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title} (Level {d.level})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Direct Manager
                    </label>
                    <select
                      value={form.managerId}
                      onChange={(e) => setForm({ ...form, managerId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="">Direct to Executive Node...</option>
                      {managerData?.items?.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.user?.firstName} {m.user?.lastName} ({m.employeeCode})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW & CREATE */}
            {step === 4 && (
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Review Personnel Enrollment Dossier</span>
                </h2>
                <div className="p-4 rounded-xl bg-[var(--surface-panel)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400">Full Legal Name:</span>
                    <div className="font-semibold text-slate-100 mt-0.5">
                      {form.firstName} {form.lastName}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Work Email:</span>
                    <div className="font-semibold text-slate-100 mt-0.5">{form.email}</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Employment Model:</span>
                    <div className="font-semibold text-slate-100 mt-0.5">{form.employmentType}</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Effective Joining Date:</span>
                    <div className="font-semibold text-slate-100 mt-0.5 font-mono">{form.joiningDate}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
              {step > 1 ? (
                <Button
                  variant="secondary"
                  onClick={handlePrev}
                  className="gap-1.5 text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous Step</span>
                </Button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <Button
                  variant="primary"
                  onClick={handleNext}
                  className="gap-1.5 text-xs shadow-lg shadow-amber-500/20"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={handleSubmit}
                  isLoading={createMutation.isPending}
                  className="gap-1.5 text-xs shadow-lg shadow-amber-500/20"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Complete Enrollment</span>
                </Button>
              )}
            </div>
          </div>

          {/* Toast Notification */}
          {activeToast && (
            <div className="fixed bottom-6 right-6 z-50">
              <Toast
                id="new-employee-toast"
                title="Enrollment Telemetry"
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

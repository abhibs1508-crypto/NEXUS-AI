'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { z } from 'zod';
import { authService } from '../../services/auth.service';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { PasswordStrengthMeter, evaluatePasswordStrength } from './PasswordStrengthMeter';
import { cn } from '../../lib/utils';
import { ApiErrorPayload } from '../../api/types';

const strongPasswordValidation = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

const step1Schema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(2, 'Organization name must be at least 2 characters')
    .max(150, 'Organization name must not exceed 150 characters'),
  organizationSlug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Organization slug must contain only lowercase letters, numbers, and hyphens'
    )
    .min(2, 'Slug must be at least 2 characters')
    .max(100),
  industry: z.string().min(1, 'Please select your industry'),
  size: z.string().min(1, 'Please select company size'),
  organizationDomain: z.string().trim().toLowerCase().optional(),
});

const step2Schema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required').max(100),
    lastName: z.string().trim().min(1, 'Last name is required').max(100),
    email: z.string().trim().toLowerCase().email('Valid corporate email is required').max(255),
    password: strongPasswordValidation,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export interface RegisterFormData {
  // Step 1
  organizationName: string;
  organizationSlug: string;
  industry: string;
  size: string;
  organizationDomain: string;
  // Step 2
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  // Step 3
  agreeTerms: boolean;
}

const initialFormData: RegisterFormData = {
  organizationName: '',
  organizationSlug: '',
  industry: 'Technology',
  size: '51-200',
  organizationDomain: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false,
};

export interface RegisterFormProps {
  onSuccess?: () => void;
  redirectTo?: string;
  className?: string;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSuccess,
  redirectTo = '/dashboard',
  className,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<RegisterFormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Restore draft state from sessionStorage
  useEffect(() => {
    try {
      const savedDraft = sessionStorage.getItem('nexus_registration_draft');
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        setFormData((prev) => ({ ...prev, ...parsed, password: '', confirmPassword: '' }));
      }
    } catch {
      // Ignored
    }
  }, []);

  // Save draft state
  const saveDraft = (updated: RegisterFormData) => {
    try {
      const { password, confirmPassword, ...safeDraft } = updated;
      void password;
      void confirmPassword;
      sessionStorage.setItem('nexus_registration_draft', JSON.stringify(safeDraft));
    } catch {
      // Ignored
    }
  };

  const handleFieldChange = (field: keyof RegisterFormData, value: unknown) => {
    const updated = { ...formData, [field]: value };
    // Auto-generate slug from name if modifying organizationName and slug was pristine
    if (field === 'organizationName') {
      const rawSlug = (value as string)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      updated.organizationSlug = rawSlug;
    }

    setFormData(updated);
    saveDraft(updated);

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateStep1 = (): boolean => {
    const res = step1Schema.safeParse(formData);
    if (!res.success) {
      const fieldErrors: Record<string, string> = {};
      res.error.issues.forEach((issue) => {
        const key = issue.path[0] as string;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const validateStep2 = (): boolean => {
    const res = step2Schema.safeParse(formData);
    if (!res.success) {
      const fieldErrors: Record<string, string> = {};
      res.error.issues.forEach((issue) => {
        const key = issue.path[0] as string;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleNext = () => {
    setServerError(null);
    if (currentStep === 1) {
      if (validateStep1()) {
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      if (validateStep2()) {
        setCurrentStep(3);
      }
    }
  };

  const handleBack = () => {
    setServerError(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!formData.agreeTerms) {
      setErrors({ agreeTerms: 'You must agree to the Enterprise Services Agreement to bootstrap a tenant' });
      return;
    }

    setIsLoading(true);

    try {
      await authService.register({
        organizationName: formData.organizationName,
        organizationSlug: formData.organizationSlug,
        organizationDomain: formData.organizationDomain || undefined,
        industry: formData.industry,
        size: formData.size,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
      });

      // Clear draft upon successful tenant creation
      sessionStorage.removeItem('nexus_registration_draft');

      if (onSuccess) {
        onSuccess();
      } else if (typeof window !== 'undefined') {
        window.location.href = redirectTo;
      }
    } catch (err: unknown) {
      const apiErr = err as ApiErrorPayload;
      setServerError(apiErr?.message || 'Tenant registration failed. Please review your details and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Wizard Progress Indicator */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        {[
          { step: 1, title: 'Organization' },
          { step: 2, title: 'Administrator' },
          { step: 3, title: 'Bootstrap' },
        ].map((item) => {
          const isActive = currentStep === item.step;
          const isCompleted = currentStep > item.step;

          return (
            <div key={item.step} className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                  isActive
                    ? 'bg-[var(--accent-primary)] text-white'
                    : isCompleted
                    ? 'bg-[var(--color-success)] text-white'
                    : 'bg-[var(--surface-card)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                )}
              >
                {isCompleted ? <CheckCircle className="h-4 w-4" /> : item.step}
              </div>
              <span
                className={cn(
                  'text-xs hidden sm:inline font-medium',
                  isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                )}
              >
                {item.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Global Server Error Alert */}
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-[var(--color-danger)] bg-[rgba(239,68,68,0.08)] p-4 text-xs text-[var(--color-danger)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Registration Failed</span>
            {serverError}
          </div>
        </div>
      )}

      {/* Step 1: Organization Details */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Organization Legal Name *
            </label>
            <Input
              name="organizationName"
              placeholder="Acme Global Corporation"
              value={formData.organizationName}
              onChange={(e) => handleFieldChange('organizationName', e.target.value)}
              error={errors.organizationName}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Workspace Identifier / URL Slug *
            </label>
            <div className="flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] focus-within:ring-1 focus-within:ring-[var(--accent-primary)]">
              <span className="pl-3 text-xs text-[var(--text-muted)] select-none">app.nexus.ai/</span>
              <input
                type="text"
                name="organizationSlug"
                value={formData.organizationSlug}
                onChange={(e) => handleFieldChange('organizationSlug', e.target.value)}
                placeholder="acme-global"
                className="w-full bg-transparent px-2 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
              />
            </div>
            {errors.organizationSlug && (
              <p className="mt-1 text-2xs text-[var(--color-danger)]">{errors.organizationSlug}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Industry *
              </label>
              <select
                value={formData.industry}
                onChange={(e) => handleFieldChange('industry', e.target.value)}
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
              >
                <option value="Technology">Technology & SaaS</option>
                <option value="Financial Services">Financial Services</option>
                <option value="Healthcare">Healthcare & Life Sciences</option>
                <option value="Manufacturing">Manufacturing & Logistics</option>
                <option value="Retail">Retail & E-Commerce</option>
                <option value="Consulting">Consulting & Legal</option>
                <option value="Other">Other Enterprise</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Workforce Size *
              </label>
              <select
                value={formData.size}
                onChange={(e) => handleFieldChange('size', e.target.value)}
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
              >
                <option value="1-50">1 - 50 Employees</option>
                <option value="51-200">51 - 200 Employees</option>
                <option value="201-1000">201 - 1,000 Employees</option>
                <option value="1000+">1,000+ Employees</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Corporate Domain (Optional)
            </label>
            <Input
              name="organizationDomain"
              placeholder="acmecorp.com"
              value={formData.organizationDomain}
              onChange={(e) => handleFieldChange('organizationDomain', e.target.value)}
            />
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={handleNext}
            className="w-full justify-center py-2.5 mt-2"
          >
            Continue to Administrator Profile
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Step 2: Administrator Profile */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                First Name *
              </label>
              <Input
                name="firstName"
                placeholder="Sarah"
                value={formData.firstName}
                onChange={(e) => handleFieldChange('firstName', e.target.value)}
                error={errors.firstName}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Last Name *
              </label>
              <Input
                name="lastName"
                placeholder="Connor"
                value={formData.lastName}
                onChange={(e) => handleFieldChange('lastName', e.target.value)}
                error={errors.lastName}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Administrator Email *
            </label>
            <Input
              name="email"
              type="email"
              placeholder="sarah.connor@acmecorp.com"
              value={formData.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              error={errors.email}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Root Password *
            </label>
            <Input
              name="password"
              type="password"
              placeholder="••••••••••••"
              value={formData.password}
              onChange={(e) => handleFieldChange('password', e.target.value)}
              error={errors.password}
            />
            <PasswordStrengthMeter password={formData.password} />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Confirm Password *
            </label>
            <Input
              name="confirmPassword"
              type="password"
              placeholder="••••••••••••"
              value={formData.confirmPassword}
              onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="button" variant="outline" onClick={handleBack} className="w-1/3">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleNext}
              disabled={!evaluatePasswordStrength(formData.password).isValid}
              className="w-2/3 justify-center"
            >
              Review Workspace
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Bootstrap Confirmation */}
      {currentStep === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Enterprise Tenant Specification
              </span>
              <span className="rounded bg-[var(--accent-subtle)] px-2 py-0.5 text-2xs font-mono font-medium text-[var(--accent-primary)]">
                Tier: Enterprise
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-2xs">
              <div>
                <span className="text-[var(--text-muted)] block">Organization:</span>
                <span className="font-semibold text-[var(--text-primary)]">{formData.organizationName}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Workspace Domain:</span>
                <span className="font-mono text-[var(--text-primary)]">{formData.organizationSlug}.nexus.ai</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Industry & Scale:</span>
                <span className="text-[var(--text-primary)]">{formData.industry} &bull; {formData.size}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Root Administrator:</span>
                <span className="text-[var(--text-primary)]">{formData.firstName} {formData.lastName} ({formData.email})</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 text-2xs text-[var(--text-secondary)] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Automated Tenant Provisioning
            </div>
            <p>
              Submitting initializes your multi-tenant database partitions, installs baseline RBAC roles (Super Admin, HR, Recruiter, Executive), and connects your isolated AI Copilot agents.
            </p>
          </div>

          <div>
            <label className="flex items-start gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.agreeTerms}
                onChange={(e) => handleFieldChange('agreeTerms', e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
              />
              <span className="text-2xs text-[var(--text-secondary)] leading-relaxed">
                I agree to the NEXUS AI Enterprise Master Services Agreement, Data Protection Addendum (GDPR / CCPA), and Acceptable Use Policy.
              </span>
            </label>
            {errors.agreeTerms && (
              <p className="mt-1 text-2xs text-[var(--color-danger)]">{errors.agreeTerms}</p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="button" variant="outline" onClick={handleBack} disabled={isLoading} className="w-1/3">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading || !formData.agreeTerms}
              className="w-2/3 justify-center shadow-md shadow-[rgba(255,107,0,0.25)]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Bootstrapping Tenant...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Bootstrap Workspace
                </>
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Existing Account Footer Link */}
      <div className="pt-2 text-center text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
        Already registered?{' '}
        <a href="/login" className="font-medium text-[var(--accent-primary)] hover:underline">
          Sign In
        </a>
      </div>
    </div>
  );
};

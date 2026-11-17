'use client';

import React, { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { authService } from '../../services/auth.service';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { cn } from '../../lib/utils';
import { ApiErrorPayload } from '../../api/types';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid corporate email address'),
});

export interface ForgotPasswordFormProps {
  className?: string;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ className }) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [demoToken, setDemoToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = forgotPasswordSchema.safeParse({ email });
    if (!validation.success) {
      setEmailError(validation.error.issues[0]?.message || 'Invalid email');
      return;
    }

    setEmailError(null);
    setIsLoading(true);

    try {
      const response = await authService.forgotPassword({ email });
      setIsSubmitted(true);
      if (response.resetToken) {
        setDemoToken(response.resetToken);
      }
    } catch (err: unknown) {
      const apiErr = err as ApiErrorPayload;
      setServerError(apiErr?.message || 'Unable to submit password recovery request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className={cn('space-y-6 text-center', className)}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(16,185,129,0.12)] text-[var(--color-success)]">
          <CheckCircle className="h-7 w-7" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Password Recovery Dispatched</h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            If an active enterprise account is registered to <span className="font-semibold text-[var(--text-primary)]">{email}</span>, a secure password reset token has been dispatched.
          </p>
        </div>

        {demoToken && (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 text-left">
            <span className="text-2xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block mb-1">
              Dev/Test Simulation Token:
            </span>
            <div className="flex items-center justify-between gap-2">
              <code className="text-2xs font-mono text-[var(--accent-primary)] break-all">{demoToken}</code>
              <a
                href={`/reset-password?token=${demoToken}`}
                className="rounded bg-[var(--accent-primary)] px-2.5 py-1 text-2xs font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors shrink-0"
              >
                Reset Now
              </a>
            </div>
          </div>
        )}

        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 text-2xs text-[var(--text-muted)] text-left">
          <strong>Security Notice:</strong> Recovery tokens automatically expire in 15 minutes. If you do not receive an email within 2 minutes, verify your spam folder or contact your IT security administrator.
        </div>

        <div className="pt-2">
          <a
            href="/login"
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-5', className)} noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-[var(--color-danger)] bg-[rgba(239,68,68,0.08)] p-4 text-xs text-[var(--color-danger)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Recovery Request Failed</span>
            {serverError}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="recovery-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          Account Corporate Email Address
        </label>
        <Input
          id="recovery-email"
          type="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(null);
            if (serverError) setServerError(null);
          }}
          disabled={isLoading}
          error={emailError || undefined}
          className="w-full"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        disabled={isLoading}
        className="w-full justify-center py-2.5 text-sm font-semibold shadow-md shadow-[rgba(255,107,0,0.25)]"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating Recovery Token...
          </>
        ) : (
          <>
            <Mail className="mr-2 h-4 w-4" />
            Send Password Recovery Link
          </>
        )}
      </Button>

      <div className="pt-4 text-center text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
        Remember your password?{' '}
        <a href="/login" className="font-medium text-[var(--accent-primary)] hover:underline">
          Return to Sign In
        </a>
      </div>
    </form>
  );
};

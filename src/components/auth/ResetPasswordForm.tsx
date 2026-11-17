'use client';

import React, { useState, useEffect } from 'react';
import { KeyRound, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { z } from 'zod';
import { authService } from '../../services/auth.service';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { PasswordStrengthMeter, evaluatePasswordStrength } from './PasswordStrengthMeter';
import { cn } from '../../lib/utils';
import { ApiErrorPayload } from '../../api/types';

const resetPasswordFormSchema = z
  .object({
    token: z.string().trim().min(1, 'Password reset token is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must not exceed 128 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordFormSchema>;

export interface ResetPasswordFormProps {
  initialToken?: string;
  className?: string;
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  initialToken = '',
  className,
}) => {
  const [formData, setFormData] = useState<ResetPasswordFormData>({
    token: initialToken,
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ResetPasswordFormData, string>>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Read URL token parameter if in browser
  useEffect(() => {
    if (typeof window !== 'undefined' && !formData.token) {
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get('token');
      if (urlToken) {
        setFormData((prev) => ({ ...prev, token: urlToken }));
      }
    }
  }, [formData.token]);

  const handleInputChange = (field: keyof ResetPasswordFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = resetPasswordFormSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Partial<Record<keyof ResetPasswordFormData, string>> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof ResetPasswordFormData;
        fieldErrors[field] = issue.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      await authService.resetPassword({
        token: formData.token,
        newPassword: formData.newPassword,
      });
      setIsSuccess(true);
    } catch (err: unknown) {
      const apiErr = err as ApiErrorPayload;
      const message = apiErr?.message || '';
      if (message.toLowerCase().includes('expired')) {
        setServerError('This password reset token has expired. Please request a new recovery link.');
      } else if (message.toLowerCase().includes('invalid') || apiErr?.code === 'NOT_FOUND') {
        setServerError('Invalid reset token or token has already been consumed.');
      } else {
        setServerError(message || 'Failed to reset password. Please verify the token.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={cn('space-y-6 text-center', className)}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(16,185,129,0.12)] text-[var(--color-success)]">
          <CheckCircle className="h-7 w-7" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Password Reset Successful</h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            Your enterprise security credentials have been updated and all previous sessions have been securely terminated.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.href = '/login';
          }}
          className="w-full justify-center py-2.5 shadow-md shadow-[rgba(255,107,0,0.25)]"
        >
          Sign In with New Password
        </Button>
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
            <span className="font-semibold block mb-0.5">Reset Failed</span>
            {serverError}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="reset-token" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          Security Reset Token *
        </label>
        <Input
          id="reset-token"
          name="token"
          placeholder="Paste or enter 64-char security token"
          value={formData.token}
          onChange={(e) => handleInputChange('token', e.target.value)}
          disabled={isLoading}
          error={formErrors.token}
          className="w-full font-mono text-xs"
        />
      </div>

      <div>
        <label htmlFor="reset-new-password" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          New Strong Password *
        </label>
        <div className="relative">
          <Input
            id="reset-new-password"
            name="newPassword"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••••••"
            value={formData.newPassword}
            onChange={(e) => handleInputChange('newPassword', e.target.value)}
            disabled={isLoading}
            error={formErrors.newPassword}
            className="w-full pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <PasswordStrengthMeter password={formData.newPassword} />
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          Confirm New Password *
        </label>
        <Input
          id="reset-confirm-password"
          name="confirmPassword"
          type="password"
          placeholder="••••••••••••"
          value={formData.confirmPassword}
          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
          disabled={isLoading}
          error={formErrors.confirmPassword}
          className="w-full"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        disabled={isLoading || !evaluatePasswordStrength(formData.newPassword).isValid}
        className="w-full justify-center py-2.5 text-sm font-semibold shadow-md shadow-[rgba(255,107,0,0.25)]"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Updating Credentials...
          </>
        ) : (
          <>
            <KeyRound className="mr-2 h-4 w-4" />
            Reset Password & Revoke Prior Sessions
          </>
        )}
      </Button>

      <div className="pt-4 text-center text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
        <a href="/login" className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </a>
      </div>
    </form>
  );
};

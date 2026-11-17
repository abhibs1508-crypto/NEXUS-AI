'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, AlertCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../stores/useAuthStore';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { cn } from '../../lib/utils';
import { ApiErrorPayload } from '../../api/types';

const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please provide a valid corporate email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginFormSchema>;

export interface LoginFormProps {
  onSuccess?: () => void;
  redirectTo?: string;
  className?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSuccess,
  redirectTo = '/dashboard',
  className,
}) => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'credentials' | 'locked' | 'rateLimit' | 'server' | null>(null);

  const rememberMe = useAuthStore((state) => state.rememberMe);
  const setRememberMe = useAuthStore((state) => state.setRememberMe);

  const handleInputChange = (field: keyof LoginFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      setServerError(null);
      setErrorType(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setErrorType(null);

    const validation = loginFormSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof LoginFormData;
        fieldErrors[field] = issue.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      await authService.login({
        email: formData.email,
        password: formData.password,
      });

      if (onSuccess) {
        onSuccess();
      } else if (typeof window !== 'undefined') {
        window.location.href = redirectTo;
      }
    } catch (err: unknown) {
      const apiErr = err as ApiErrorPayload;
      const code = apiErr?.code || '';
      const message = apiErr?.message || '';

      if (code === 'UNAUTHORIZED' || message.toLowerCase().includes('invalid credential')) {
        setErrorType('credentials');
        setServerError('Invalid email or password. Please verify your credentials and try again.');
      } else if (code === 'ACCOUNT_LOCKED' || message.toLowerCase().includes('locked')) {
        setErrorType('locked');
        setServerError('Your account has been temporarily locked for security. Please contact your organization administrator.');
      } else if (code === 'RATE_LIMIT_EXCEEDED' || message.toLowerCase().includes('rate limit')) {
        setErrorType('rateLimit');
        setServerError('Too many authentication attempts. Please wait 60 seconds before trying again.');
      } else {
        setErrorType('server');
        setServerError(message || 'Unable to connect to the authentication server. Please check your network connection.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-5', className)} noValidate>
      {/* Server Error Alert */}
      {serverError && (
        <div
          role="alert"
          className={cn(
            'flex items-start gap-3 rounded-lg border p-4 text-xs leading-relaxed',
            errorType === 'locked'
              ? 'border-[var(--color-danger)] bg-[rgba(239,68,68,0.08)] text-[var(--color-danger)]'
              : errorType === 'rateLimit'
              ? 'border-[var(--color-warning)] bg-[rgba(245,158,11,0.08)] text-[var(--color-warning)]'
              : 'border-[var(--color-danger)] bg-[rgba(239,68,68,0.08)] text-[var(--color-danger)]'
          )}
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Authentication Failed</span>
            {serverError}
          </div>
        </div>
      )}

      {/* Corporate Email Input */}
      <div>
        <label
          htmlFor="login-email"
          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
        >
          Corporate Email Address
        </label>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="name@company.com"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          disabled={isLoading}
          error={formErrors.email}
          className="w-full"
        />
      </div>

      {/* Password Input with Show/Hide Toggle */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="login-password"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Password
          </label>
          <a
            href="/forgot-password"
            tabIndex={0}
            className="text-xs text-[var(--accent-primary)] hover:underline focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] rounded"
          >
            Forgot password?
          </a>
        </div>
        <div className="relative">
          <Input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••••••"
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            disabled={isLoading}
            error={formErrors.password}
            className="w-full pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Remember Me Checkbox */}
      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={isLoading}
            className="h-4 w-4 rounded border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
          />
          <span className="text-xs text-[var(--text-secondary)]">Remember this device for 30 days</span>
        </label>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="primary"
        disabled={isLoading}
        className="w-full justify-center py-2.5 text-sm font-semibold shadow-md shadow-[rgba(255,107,0,0.25)]"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Authenticating Session...
          </>
        ) : (
          <>
            <LogIn className="mr-2 h-4 w-4" />
            Sign In to Enterprise Workspace
          </>
        )}
      </Button>

      {/* Register Organization CTA */}
      <div className="pt-4 text-center text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
        New to NEXUS AI?{' '}
        <a
          href="/register"
          className="font-medium text-[var(--accent-primary)] hover:underline focus:outline-none"
        >
          Register your organization
        </a>
      </div>
    </form>
  );
};

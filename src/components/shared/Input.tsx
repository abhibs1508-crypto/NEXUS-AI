'use client';

import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff, Search, X, DollarSign, Phone } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variantType?: 'text' | 'email' | 'password' | 'search' | 'number' | 'currency' | 'phone';
  onClear?: () => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      success,
      helperText,
      leftIcon,
      rightIcon,
      id,
      disabled,
      variantType = 'text',
      type = 'text',
      value,
      onChange,
      onClear,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

    let effectiveType = type;
    let effectiveLeftIcon = leftIcon;
    let effectiveRightIcon = rightIcon;

    if (variantType === 'password') {
      effectiveType = showPassword ? 'text' : 'password';
      effectiveRightIcon = (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShowPassword(!showPassword)}
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      );
    } else if (variantType === 'search') {
      if (!effectiveLeftIcon) {
        effectiveLeftIcon = <Search className="h-4 w-4 text-[var(--text-muted)]" />;
      }
      if (value && onClear) {
        effectiveRightIcon = (
          <button
            type="button"
            tabIndex={-1}
            onClick={onClear}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        );
      }
    } else if (variantType === 'currency') {
      if (!effectiveLeftIcon) {
        effectiveLeftIcon = <DollarSign className="h-4 w-4 text-[var(--text-muted)]" />;
      }
    } else if (variantType === 'phone') {
      if (!effectiveLeftIcon) {
        effectiveLeftIcon = <Phone className="h-4 w-4 text-[var(--text-muted)]" />;
      }
    }

    return (
      <div className="w-full">
        {label && (
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={inputId}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {label}
            </label>
            {success && (
              <span className="text-2xs font-medium text-[var(--color-success)]">Verified</span>
            )}
          </div>
        )}

        <div className="relative flex items-center">
          {effectiveLeftIcon && (
            <div className="pointer-events-none absolute left-3 flex items-center text-[var(--text-muted)]">
              {effectiveLeftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={effectiveType}
            value={value}
            onChange={onChange}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={cn(
              'h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-150',
              'hover:border-[var(--border-strong)]',
              'focus-visible:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-primary)] focus-visible:bg-[var(--surface-panel)]',
              'disabled:cursor-not-allowed disabled:opacity-50',
              effectiveLeftIcon && 'pl-9',
              effectiveRightIcon && 'pr-9',
              error &&
                'border-[var(--color-danger)] focus-visible:border-[var(--color-danger)] focus-visible:ring-[var(--color-danger)]',
              success && 'border-[var(--color-success)]/60',
              className
            )}
            {...props}
          />

          {effectiveRightIcon && (
            <div className="absolute right-3 flex items-center text-[var(--text-muted)]">
              {effectiveRightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p id={`${inputId}-error`} className="mt-1.5 text-xs text-[var(--color-danger)] font-medium flex items-center gap-1" role="alert">
            <span>●</span> {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="mt-1.5 text-xs text-[var(--text-muted)]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

import React, { forwardRef } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DatePickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || (label ? `date-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            type="date"
            className={cn(
              'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 text-xs text-[var(--text-primary)] transition-colors',
              'focus-visible:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-primary)]',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-[var(--color-danger)]',
              className
            )}
            {...props}
          />
          <CalendarIcon className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--text-muted)]" />
        </div>
        {error ? (
          <p className="mt-1 text-xs text-[var(--color-danger)]" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="mt-1 text-xs text-[var(--text-muted)]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

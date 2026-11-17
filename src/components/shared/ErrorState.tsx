import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  requestId?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Failed to load content',
  message = 'An unexpected error occurred while communicating with the server.',
  requestId,
  onRetry,
  className,
}) => {
  return (
    <div
      role="alert"
      className={cn(
        'flex min-h-[220px] flex-col items-center justify-center rounded-[var(--radius-md)] border border-[rgba(239,68,68,0.2)] bg-[var(--surface-card)] p-8 text-center',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(239,68,68,0.12)] text-[var(--color-danger)] mb-3">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">{message}</p>}
      {requestId && (
        <span className="mt-2 font-mono text-2xs text-[var(--text-muted)]">
          Trace ID: {requestId}
        </span>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4 gap-2">
          <RotateCcw className="h-3.5 w-3.5" />
          Retry Request
        </Button>
      )}
    </div>
  );
};

import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

interface UnauthorizedLayoutProps {
  requiredPermission?: string;
}

export const UnauthorizedLayout: React.FC<UnauthorizedLayoutProps> = ({ requiredPermission }) => {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(239,68,68,0.12)] text-[var(--color-danger)]">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Access Denied</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        You do not possess the necessary authorization credentials to access this enterprise module.
      </p>
      {requiredPermission && (
        <div className="mt-3 rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 font-mono text-xs text-[var(--text-muted)]">
          Required Permission: {requiredPermission}
        </div>
      )}
      <button
        onClick={() => {
          if (typeof window !== 'undefined') window.history.back();
        }}
        className="mt-6 flex items-center gap-2 rounded-md bg-[var(--surface-card)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--surface-card-hover)] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Previous Page
      </button>
    </div>
  );
};

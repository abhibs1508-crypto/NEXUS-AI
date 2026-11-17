'use client';

import React, { useState } from 'react';
import { ServerCrash, RefreshCw, Home, Copy, Check } from 'lucide-react';
import { Button } from '../shared/Button';

export interface ServerErrorPageProps {
  error?: Error & { digest?: string };
  reset?: () => void;
  requestId?: string;
}

export const ServerErrorPage: React.FC<ServerErrorPageProps> = ({
  error,
  reset,
  requestId = `req_nx_${Math.random().toString(36).substring(2, 10)}`,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(requestId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex min-h-[75vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(239,68,68,0.12)] text-[var(--color-danger)] shadow-lg shadow-[rgba(239,68,68,0.15)]">
        <ServerCrash className="h-8 w-8" />
      </div>

      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 font-mono text-2xs font-semibold uppercase tracking-wider text-[var(--color-danger)] mb-3">
        HTTP 500 &bull; Internal Server Fault
      </span>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
        Service Temporarily Unavailable
      </h1>

      <p className="mt-3 max-w-lg text-sm text-[var(--text-secondary)] leading-relaxed">
        An unexpected exception occurred while processing this request. Our site reliability engineering team has been automatically alerted via the telemetry pipeline.
      </p>

      {/* Incident Metadata & Request ID */}
      <div className="mt-6 w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-left space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-muted)]">Correlation ID:</span>
          <div className="flex items-center gap-1.5">
            <code className="font-mono text-2xs text-[var(--accent-primary)]">{requestId}</code>
            <button
              onClick={handleCopyId}
              title="Copy Incident ID"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {error?.digest && (
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-2xs">
            <span className="text-[var(--text-muted)]">Digest:</span>
            <span className="font-mono text-[var(--text-secondary)]">{error.digest}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {reset ? (
          <Button variant="primary" onClick={reset} className="shadow-md shadow-[rgba(255,107,0,0.25)]">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry Operation
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={() => {
              if (typeof window !== 'undefined') window.location.reload();
            }}
            className="shadow-md shadow-[rgba(255,107,0,0.25)]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Reload Workspace
          </Button>
        )}

        <Button
          variant="outline"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.href = '/dashboard';
          }}
        >
          <Home className="mr-2 h-4 w-4" />
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
};

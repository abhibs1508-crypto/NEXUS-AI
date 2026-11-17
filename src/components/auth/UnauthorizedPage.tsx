'use client';

import React from 'react';
import { ShieldAlert, LogIn, Home, HelpCircle } from 'lucide-react';
import { Button } from '../shared/Button';

export interface UnauthorizedPageProps {
  reason?: string;
}

export const UnauthorizedPage: React.FC<UnauthorizedPageProps> = ({
  reason = 'Your credentials could not be validated or your session token has expired.',
}) => {
  return (
    <div className="flex min-h-[75vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(239,68,68,0.12)] text-[var(--color-danger)] shadow-lg shadow-[rgba(239,68,68,0.15)]">
        <ShieldAlert className="h-8 w-8" />
      </div>

      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 font-mono text-2xs font-semibold uppercase tracking-wider text-[var(--color-danger)] mb-3">
        HTTP 401 &bull; Authentication Required
      </span>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
        Unauthorized Workspace Access
      </h1>

      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
        {reason} Please re-authenticate through the enterprise access gateway to establish a verified zero-trust session.
      </p>

      {/* Suggested Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="primary"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.href = '/login';
          }}
          className="shadow-md shadow-[rgba(255,107,0,0.25)]"
        >
          <LogIn className="mr-2 h-4 w-4" />
          Authenticate Now
        </Button>

        <Button
          variant="outline"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.href = '/dashboard';
          }}
        >
          <Home className="mr-2 h-4 w-4" />
          Return Home
        </Button>
      </div>

      <div className="mt-12 flex items-center gap-2 text-2xs text-[var(--text-muted)]">
        <HelpCircle className="h-3.5 w-3.5" />
        <span>Need assistance? Contact your organization IT administrator or compliance officer.</span>
      </div>
    </div>
  );
};

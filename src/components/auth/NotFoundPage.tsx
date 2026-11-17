'use client';

import React from 'react';
import { Compass, Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '../shared/Button';

export interface NotFoundPageProps {
  customMessage?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ customMessage }) => {
  return (
    <div className="flex min-h-[75vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-card)] text-[var(--accent-primary)] border border-[var(--border-subtle)] shadow-md">
        <Compass className="h-8 w-8 animate-pulse" />
      </div>

      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 font-mono text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
        HTTP 404 &bull; Resource Not Found
      </span>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
        Page Does Not Exist
      </h1>

      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
        {customMessage ||
          'The endpoint, entity, or workspace view you requested cannot be located. It may have been archived, relocated, or your URL may be invalid.'}
      </p>

      {/* Suggested Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="primary"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.href = '/dashboard';
          }}
          className="shadow-md shadow-[rgba(255,107,0,0.25)]"
        >
          <Home className="mr-2 h-4 w-4" />
          Return to Dashboard
        </Button>

        <Button
          variant="outline"
          onClick={() => {
            if (typeof window !== 'undefined') window.history.back();
          }}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous Page
        </Button>

        <button
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
            }
          }}
          className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-card-hover)] transition-colors"
        >
          <Search className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>Press <kbd className="font-mono font-bold text-[var(--text-primary)]">⌘K</kbd> to Search</span>
        </button>
      </div>
    </div>
  );
};

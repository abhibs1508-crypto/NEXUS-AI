'use client';

import React from 'react';
import { Wrench, RefreshCw, Activity, ShieldCheck } from 'lucide-react';
import { Button } from '../shared/Button';

export interface MaintenancePageProps {
  estimatedTime?: string;
}

export const MaintenancePage: React.FC<MaintenancePageProps> = ({
  estimatedTime = '15 minutes',
}) => {
  return (
    <div className="flex min-h-[75vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(255,107,0,0.12)] text-[var(--accent-primary)] shadow-lg shadow-[rgba(255,107,0,0.15)]">
        <Wrench className="h-8 w-8 animate-bounce" />
      </div>

      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 font-mono text-2xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] mb-3">
        Scheduled Infrastructure Upgrade
      </span>

      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
        Platform Maintenance in Progress
      </h1>

      <p className="mt-3 max-w-lg text-sm text-[var(--text-secondary)] leading-relaxed">
        We are executing scheduled database index optimizations and AI Copilot vector model updates. Service will resume shortly with zero data interruption.
      </p>

      {/* Maintenance Specification */}
      <div className="mt-6 w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-left space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <span className="text-[var(--text-muted)]">Estimated Completion:</span>
          <span className="font-semibold text-[var(--text-primary)] font-mono">{estimatedTime}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-muted)]">Data Integrity Status:</span>
          <span className="flex items-center gap-1 font-semibold text-[var(--color-success)] text-2xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Guaranteed & Preserved
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="primary"
          onClick={() => {
            if (typeof window !== 'undefined') window.location.reload();
          }}
          className="shadow-md shadow-[rgba(255,107,0,0.25)]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Check Service Status
        </Button>

        <a
          href="https://status.nexus.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-card-hover)] transition-colors"
        >
          <Activity className="h-4 w-4 text-[var(--color-info)]" />
          Live Status Page
        </a>
      </div>
    </div>
  );
};

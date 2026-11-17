'use client';

import React from 'react';
import { Sparkles, ShieldCheck, AlertCircle, ArrowUpRight, TrendingUp, Users, Calendar, CheckSquare } from 'lucide-react';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface ExecutiveHeroProps {
  organizationName?: string;
  healthScore?: number;
  criticalAlertCount?: number;
  todaySnapshot?: {
    activeToday: number;
    onLeaveToday: number;
    openRequisitions: number;
    pendingApprovals: number;
  };
  aiExecutiveSummary?: string;
  onOpenCopilot?: () => void;
  onViewAlerts?: () => void;
  className?: string;
}

export const ExecutiveHero: React.FC<ExecutiveHeroProps> = ({
  organizationName = 'Acme Global Enterprises',
  healthScore = 98.4,
  criticalAlertCount = 2,
  todaySnapshot = {
    activeToday: 1248,
    onLeaveToday: 34,
    openRequisitions: 18,
    pendingApprovals: 7,
  },
  aiExecutiveSummary = 'Workforce operations running at optimal capacity. Neural analysis detected 2 potential flight risks in Core Engineering. ATS hiring velocity is +14% ahead of quarterly plan.',
  onOpenCopilot,
  onViewAlerts,
  className,
}) => {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-gradient-to-br from-[#12161F] via-[#171D28] to-[#0B0D12] p-6 sm:p-8 text-[var(--text-primary)] shadow-overlay',
        className
      )}
    >
      {/* 3D Neural Holographic Mesh & Ambient Glow Backdrop */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#FF6B00]/15 blur-3xl animate-orb-float" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#FFA64D]/10 blur-3xl" />

      {/* Grid Pattern Layer */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Column: Organization Health & AI Briefing */}
        <div className="space-y-4 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#FF6B00] animate-pulse" />
              Workforce Operating System
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Health Score: {healthScore}%
            </span>
            {criticalAlertCount > 0 && (
              <button
                type="button"
                onClick={onViewAlerts}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/25 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                {criticalAlertCount} Actionable Alerts
              </button>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              {organizationName}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] font-medium">
              Autonomous workforce intelligence, neural talent retention & multi-hub operational control.
            </p>
          </div>

          {/* AI Executive Briefing Pill */}
          <div className="p-3.5 rounded-[var(--radius-md)] bg-[var(--surface-canvas)]/80 border border-[#FF6B00]/30 backdrop-blur-md shadow-sm">
            <div className="flex items-start gap-2.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FF6B00] text-white shadow-glow">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-bold uppercase tracking-wider text-[#FF6B00]">
                    AI Copilot Executive Briefing
                  </span>
                  <span className="text-3xs font-mono text-[var(--text-muted)]">
                    Refreshed 2m ago
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-primary)] leading-relaxed font-normal">
                  {aiExecutiveSummary}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 3D Holographic Today Snapshot & Copilot Launcher */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-4 lg:w-80 shrink-0">
          {/* Today Snapshot Cards */}
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--surface-card)]/90 border border-[var(--border-subtle)] backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Today Snapshot
              </span>
              <span className="text-2xs font-medium text-emerald-400">Live Pulse</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-left">
              <div className="p-2 rounded bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                <div className="flex items-center gap-1 text-2xs text-[var(--text-muted)]">
                  <Users className="h-3 w-3" />
                  <span>On Duty</span>
                </div>
                <div className="mt-1 text-base font-extrabold font-mono text-[var(--text-primary)]">
                  {todaySnapshot.activeToday.toLocaleString()}
                </div>
              </div>

              <div className="p-2 rounded bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                <div className="flex items-center gap-1 text-2xs text-[var(--text-muted)]">
                  <Calendar className="h-3 w-3" />
                  <span>On Leave</span>
                </div>
                <div className="mt-1 text-base font-extrabold font-mono text-amber-400">
                  {todaySnapshot.onLeaveToday}
                </div>
              </div>

              <div className="p-2 rounded bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                <div className="flex items-center gap-1 text-2xs text-[var(--text-muted)]">
                  <TrendingUp className="h-3 w-3" />
                  <span>Open Roles</span>
                </div>
                <div className="mt-1 text-base font-extrabold font-mono text-blue-400">
                  {todaySnapshot.openRequisitions}
                </div>
              </div>

              <div className="p-2 rounded bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                <div className="flex items-center gap-1 text-2xs text-[var(--text-muted)]">
                  <CheckSquare className="h-3 w-3" />
                  <span>Approvals</span>
                </div>
                <div className="mt-1 text-base font-extrabold font-mono text-rose-400">
                  {todaySnapshot.pendingApprovals}
                </div>
              </div>
            </div>
          </div>

          {/* Quick AI Trigger */}
          <Button
            variant="glow"
            size="md"
            onClick={onOpenCopilot}
            className="w-full justify-between"
            rightIcon={<ArrowUpRight className="h-4 w-4" />}
          >
            Launch Executive Copilot
          </Button>
        </div>
      </div>
    </div>
  );
};

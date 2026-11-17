'use client';

import React from 'react';
import { ShieldCheck, Sparkles, Cpu, Layers } from 'lucide-react';
import { SecurityBadges } from './SecurityBadges';
import { ThemeSwitcher } from '../shell/header/ThemeSwitcher';

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children }) => {
  return (
    <div className="flex min-h-screen w-full bg-[var(--surface-canvas)]">
      {/* Left Pane: Enterprise Control Center Brand Showcase */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--surface-panel)] p-12 relative overflow-hidden">
        {/* Subtle geometric background accents */}
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[var(--accent-subtle)] opacity-40 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[rgba(255,107,0,0.06)] blur-3xl pointer-events-none" />

        {/* Top Branding */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-primary)] font-bold text-white shadow-lg shadow-[rgba(255,107,0,0.35)]">
              NX
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                NEXUS <span className="text-[var(--accent-primary)]">AI</span>
              </span>
              <span className="text-2xs font-mono text-[var(--text-muted)]">Enterprise Platform v12.1.0</span>
            </div>
          </div>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 text-2xs font-medium text-[var(--text-secondary)]">
            Multi-Tenant Isolation
          </span>
        </div>

        {/* Middle Feature Highlights */}
        <div className="max-w-lg my-auto py-10 relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 text-xs text-[var(--text-secondary)] mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>Autonomous Enterprise Workforce Engine</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            Intelligent Workforce Orchestration & People Operations
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
            Accelerate your organization with real-time vector embeddings, multi-model HR Copilots, automated attrition risk detection, and zero-trust multi-tenant security.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
                142 REST Services
              </div>
              <p className="mt-1 text-2xs text-[var(--text-muted)]">
                Fully mapped HRMS, talent, payroll, & copilot endpoints.
              </p>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Layers className="h-4 w-4 text-[var(--color-success)]" />
                Dual AI Engine
              </div>
              <p className="mt-1 text-2xs text-[var(--text-muted)]">
                Ollama local LLM + Qdrant semantic vector index.
              </p>
            </div>
          </div>

          <SecurityBadges variant="detailed" className="mt-6" />
        </div>

        {/* Bottom Footer Info */}
        <div className="flex items-center justify-between text-2xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-6 relative z-10">
          <span>&copy; {new Date().getFullYear()} NEXUS AI Platform. All rights reserved.</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-success)]" />
            End-to-End Encrypted Session
          </span>
        </div>
      </div>

      {/* Right Pane: Form Interface */}
      <div className="flex w-full lg:w-1/2 flex-col justify-between p-6 sm:p-12 relative">
        {/* Top Header Controls for Mobile & Desktop */}
        <div className="flex items-center justify-between pb-6">
          <div className="flex lg:hidden items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent-primary)] font-bold text-white text-xs">
              NX
            </div>
            <span className="text-base font-bold text-[var(--text-primary)]">
              NEXUS <span className="text-[var(--accent-primary)]">AI</span>
            </span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <ThemeSwitcher />
          </div>
        </div>

        {/* Center Content Container */}
        <div className="mx-auto w-full max-w-md my-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>}
          </div>

          {children}
        </div>

        {/* Bottom Right Legal & Security Footnote */}
        <div className="pt-8 text-center text-2xs text-[var(--text-muted)]">
          <SecurityBadges variant="compact" className="justify-center mb-2" />
          <span>Protected by Enterprise Zero-Trust Access Gateway &bull; v12.1.0</span>
        </div>
      </div>
    </div>
  );
};

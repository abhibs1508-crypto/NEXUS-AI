'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Zap,
  ArrowRight,
  ShieldAlert,
  Award,
  CalendarCheck,
  FileText,
  TrendingDown,
} from 'lucide-react';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface AiOperatingLayerProps {
  onExecuteWorkflow?: (intent: string) => void;
  className?: string;
}

export const AiOperatingLayer: React.FC<AiOperatingLayerProps> = ({
  onExecuteWorkflow,
  className,
}) => {
  const [query, setQuery] = useState('');
  const [activeIntent, setActiveIntent] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<{
    title: string;
    body: string;
    actionLabel: string;
    actionKey: string;
  } | null>(null);

  const promptChips = [
    { id: 'attrition', label: 'Review Attrition Risks', icon: <TrendingDown className="h-3 w-3 text-rose-400" /> },
    { id: 'promotions', label: 'Identify Promotion Candidates', icon: <Award className="h-3 w-3 text-emerald-400" /> },
    { id: 'attendance', label: 'Analyze Attendance Anomalies', icon: <CalendarCheck className="h-3 w-3 text-amber-400" /> },
    { id: 'report', label: 'Create Executive Board Report', icon: <FileText className="h-3 w-3 text-blue-400" /> },
    { id: 'compliance', label: 'Audit Shift Compliance', icon: <ShieldAlert className="h-3 w-3 text-purple-400" /> },
  ];

  const handleChipClick = (id: string, label: string) => {
    setActiveIntent(id);
    setIsProcessing(true);
    setQuery(label);

    setTimeout(() => {
      setIsProcessing(false);
      switch (id) {
        case 'attrition':
          setAiResponse({
            title: 'Attrition Risk Analysis: 2 Key Individuals in Engineering',
            body: 'Identified 2 Senior Distributed Systems Engineers at 89% flight risk due to market comp divergence (-18%) and lower peer review activity. Estimated enterprise impact: $420,000.',
            actionLabel: 'Deploy Retention Package',
            actionKey: 'deploy_retention',
          });
          break;
        case 'promotions':
          setAiResponse({
            title: 'Advancement Pipeline: 3 Candidates Ready for Docket',
            body: 'Elena Rostova (Staff ML Architect), Marcus Vance (Director of Sales), and Sarah Jenkins (Staff Designer) have met 100% of succession milestones.',
            actionLabel: 'Batch Approve Dockets',
            actionKey: 'approve_promotions',
          });
          break;
        case 'attendance':
          setAiResponse({
            title: 'Attendance Shift Coverage Alert: DevOps Squad',
            body: 'Friday PTO surge detected in SRE squad. 3 of 5 on-call engineers scheduled away on Dec 24. Service reliability risk elevated.',
            actionLabel: 'Rebalance Squad Schedule',
            actionKey: 'rebalance_shifts',
          });
          break;
        case 'report':
          setAiResponse({
            title: 'Q4 Workforce Operating Synthesis Compiled',
            body: 'Executive briefing dossier generated with headcount trajectory (+4.2%), ATS hiring velocity (23d time-to-fill), and compliance rating (99.2%).',
            actionLabel: 'Download Board PDF',
            actionKey: 'download_report',
          });
          break;
        default:
          setAiResponse({
            title: 'Workforce Intelligence Query Complete',
            body: 'Neural vector index queried against 142 REST controllers and Qdrant memory. Operational policy alignment confirmed.',
            actionLabel: 'View Detailed Breakdown',
            actionKey: 'view_details',
          });
      }
    }, 700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    handleChipClick('custom', query);
  };

  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-xl)] border border-[#FF6B00]/30 bg-gradient-to-r from-[#141A26] via-[#0F131C] to-[#080A0F] shadow-overlay backdrop-blur-md space-y-4 relative overflow-hidden',
        className
      )}
    >
      {/* Background Neural Shimmer */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#FF6B00]/10 blur-3xl" />

      {/* Input Row: Natural Language Operating Command Bar */}
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <div className="pointer-events-none absolute left-3.5 flex items-center text-[#FF6B00]">
          <Sparkles className="h-4 w-4" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Command NEXUS AI: 'Show critical workforce concerns', 'Review promotion candidates', 'Audit shift gaps'..."
          className="h-11 w-full rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-canvas)]/90 pl-10 pr-24 text-xs sm:text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#FF6B00] focus:ring-1 focus:ring-[#FF6B00] transition-all"
        />
        <div className="absolute right-2 flex items-center gap-1.5">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isProcessing}
            className="h-8 px-3 text-xs"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
      </form>

      {/* Suggested Fast Operational Intent Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-3xs font-semibold uppercase tracking-wider text-[var(--text-muted)] shrink-0 flex items-center gap-1">
          <Zap className="h-3 w-3 text-[#FF6B00]" /> Fast Intents:
        </span>
        {promptChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => handleChipClick(chip.id, chip.label)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-2xs font-medium border transition-all whitespace-nowrap cursor-pointer select-none',
              activeIntent === chip.id
                ? 'bg-[#FF6B00]/20 text-white border-[#FF6B00] shadow-glow'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-white'
            )}
          >
            {chip.icon}
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {/* Dynamic AI Intent Result Docket */}
      {aiResponse && (
        <div className="p-4 rounded-[var(--radius-lg)] border border-[#FF6B00]/40 bg-[var(--surface-card)]/90 backdrop-blur-md animate-in fade-in-50 zoom-in-98 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-[#FF6B00] text-white">
                  <Sparkles className="h-3 w-3" />
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-white">{aiResponse.title}</h4>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {aiResponse.body}
              </p>
            </div>

            <Button
              variant="glow"
              size="sm"
              onClick={() => onExecuteWorkflow?.(aiResponse.actionKey)}
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              className="text-xs h-8 px-3 shrink-0"
            >
              {aiResponse.actionLabel}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

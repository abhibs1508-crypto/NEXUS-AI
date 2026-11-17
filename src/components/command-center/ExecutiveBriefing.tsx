'use client';

import React from 'react';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Award,
  CheckSquare,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface BriefingItem {
  id: string;
  type: 'health' | 'attrition' | 'promotion' | 'compliance' | 'approval';
  title: string;
  detail: string;
  impact?: string;
  actionText: string;
  actionKey: string;
}

export interface ExecutiveBriefingProps {
  userName?: string;
  items?: BriefingItem[];
  onTakeAction?: (actionKey: string) => void;
  className?: string;
}

export const ExecutiveBriefing: React.FC<ExecutiveBriefingProps> = ({
  userName = 'Abhishek',
  items: customItems,
  onTakeAction,
  className,
}) => {
  const defaultItems: BriefingItem[] = [
    {
      id: 'brief-1',
      type: 'health',
      title: 'Workforce Health Increased by +4.2%',
      detail: 'Organizational capacity reached 94.2% across North America, EMEA, and APAC hubs.',
      impact: 'Operating at peak efficiency',
      actionText: 'View Pulse',
      actionKey: 'view_pulse',
    },
    {
      id: 'brief-2',
      type: 'attrition',
      title: 'Customer Success & SRE Attrition Risk Elevated',
      detail: '2 Senior Engineers and 1 Lead CSM show flight signals based on comp divergence and workload surge.',
      impact: '$420,000 replacement exposure',
      actionText: 'Deploy Retention Plan',
      actionKey: 'deploy_retention',
    },
    {
      id: 'brief-3',
      type: 'promotion',
      title: '3 Promotion Candidates Ready for Sign-Off',
      detail: 'Elena Rostova, Marcus Vance, and Sarah Jenkins exceeded Level 5 criteria for 3 consecutive quarters.',
      impact: '+18% squad delivery acceleration',
      actionText: 'Sign Promotion Docket',
      actionKey: 'sign_promotion',
    },
    {
      id: 'brief-4',
      type: 'compliance',
      title: '2 Shift Compliance Risks Require Executive Review',
      detail: 'Overlapping holiday leave in DevOps squad threatens 24/7 on-call SLA during late December.',
      impact: 'Service uptime risk',
      actionText: 'Resolve Schedule Gap',
      actionKey: 'resolve_schedule',
    },
    {
      id: 'brief-5',
      type: 'approval',
      title: '7 Executive Approvals Waiting in Docket',
      detail: 'Includes 2 Principal Architect requisitions ($190k+) and 5 off-cycle compensation proposals.',
      impact: 'Hiring pipeline paused',
      actionText: 'Batch Approve 7 Items',
      actionKey: 'batch_approve',
    },
  ];

  const items = customItems || defaultItems;

  const getItemIcon = (type: BriefingItem['type']) => {
    switch (type) {
      case 'health':
        return <TrendingUp className="h-4 w-4 text-emerald-400" />;
      case 'attrition':
        return <AlertTriangle className="h-4 w-4 text-rose-400" />;
      case 'promotion':
        return <Award className="h-4 w-4 text-[#FFA64D]" />;
      case 'compliance':
        return <ShieldAlert className="h-4 w-4 text-amber-400" />;
      case 'approval':
        return <CheckSquare className="h-4 w-4 text-blue-400" />;
    }
  };

  const getItemBorder = (type: BriefingItem['type']) => {
    switch (type) {
      case 'health':
        return 'border-l-emerald-500 bg-emerald-500/5';
      case 'attrition':
        return 'border-l-rose-500 bg-rose-500/5';
      case 'promotion':
        return 'border-l-[#FF6B00] bg-[#FF6B00]/5';
      case 'compliance':
        return 'border-l-amber-500 bg-amber-500/5';
      case 'approval':
        return 'border-l-blue-500 bg-blue-500/5';
    }
  };

  return (
    <div
      className={cn(
        'rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-gradient-to-br from-[#141A26] via-[#0F131C] to-[#080A0F] p-6 sm:p-7 shadow-overlay backdrop-blur-md space-y-5 relative overflow-hidden',
        className
      )}
    >
      {/* Subtle Luminous Orange Mesh */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-[#FF6B00]/12 blur-3xl" />

      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FF6B00] text-white shadow-glow">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="text-2xs font-bold uppercase tracking-wider text-[#FF6B00]">
              Autonomous Executive Briefing
            </span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Good Morning {userName}.
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Here is your synthesized operational reality. No noise. Only decisions and actionable insights.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="text-3xs font-mono text-[var(--text-muted)] bg-[var(--surface-canvas)] px-2.5 py-1 rounded border border-[var(--border-subtle)]">
            Qdrant Neural Grounding &bull; Live
          </span>
        </div>
      </div>

      {/* Briefing Action Stream */}
      <div className="grid grid-cols-1 gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'p-3.5 sm:p-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] border-l-4 transition-all duration-200 hover:border-[var(--border-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-card-hover',
              getItemBorder(item.type)
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                {getItemIcon(item.type)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                    {item.title}
                  </h3>
                  {item.impact && (
                    <span className="text-3xs font-mono font-semibold px-2 py-0.5 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-[#FFA64D]">
                      {item.impact}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => onTakeAction?.(item.actionKey)}
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              className="text-xs h-8 px-3.5 whitespace-nowrap self-end sm:self-center shrink-0 border-[#FF6B00]/30 hover:border-[#FF6B00] hover:text-white"
            >
              {item.actionText}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

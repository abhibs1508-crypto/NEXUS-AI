'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Users,
  Briefcase,
  GraduationCap,
  CheckSquare,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export type CommandRiskCategory = 'all' | 'workforce' | 'hiring' | 'compliance' | 'learning' | 'operations';

export interface CommandRiskItem {
  id: string;
  category: 'workforce' | 'hiring' | 'compliance' | 'learning' | 'operations';
  title: string;
  problem: string;
  businessImpact: string;
  confidenceScore: number; // percentage
  recommendedActions: string;
  actionLabel: string;
  actionKey: string;
  severity: 'critical' | 'high' | 'moderate';
}

export interface WorkforceCommandCenterProps {
  items?: CommandRiskItem[];
  onExecuteAction?: (actionKey: string) => void;
  className?: string;
}

export const WorkforceCommandCenter: React.FC<WorkforceCommandCenterProps> = ({
  items: customItems,
  onExecuteAction,
  className,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CommandRiskCategory>('all');
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());

  const defaultItems: CommandRiskItem[] = [
    {
      id: 'risk-1',
      category: 'workforce',
      title: 'High Flight Risk in Core Platform Engineering',
      problem: '3 Senior Distributed Systems Engineers show 89% flight probability. Market compensation gap (-18%) combined with a 40% reduction in code review interactions.',
      businessImpact: '$420,000 replacement cost & 3-week product delay',
      confidenceScore: 94,
      recommendedActions: 'Dispatch automated equity refresh proposal and executive 1:1 check-in schedule.',
      actionLabel: 'Deploy Retention Package',
      actionKey: 'action_deploy_retention',
      severity: 'critical',
    },
    {
      id: 'risk-2',
      category: 'hiring',
      title: 'EMEA Enterprise Sales Candidate Stall',
      problem: 'Average time-to-offer lengthened by 14 days in London Sales. 2 top-tier Account Executive candidates in final interview round awaiting prompt evaluation.',
      businessImpact: 'Risk of candidate drop-off to competing offers',
      confidenceScore: 91,
      recommendedActions: 'Fast-track final executive round and dispatch automatic reminder to hiring panel.',
      actionLabel: 'Fast-Track ATS Docket',
      actionKey: 'action_fast_track_ats',
      severity: 'high',
    },
    {
      id: 'risk-3',
      category: 'compliance',
      title: 'Critical Holiday Shift Coverage Gap in SRE Squad',
      problem: '3 out of 5 SRE engineers have requested PTO overlapping between Dec 24 and Jan 2. Zero secondary on-call coverage scheduled.',
      businessImpact: 'Severe threat to 99.99% enterprise uptime SLA',
      confidenceScore: 98,
      recommendedActions: 'Rebalance squad PTO schedule and activate standby shift differential stipend.',
      actionLabel: 'Rebalance Shift Coverage',
      actionKey: 'action_rebalance_shifts',
      severity: 'critical',
    },
    {
      id: 'risk-4',
      category: 'learning',
      title: 'Skill Gap in Vector Databases & Multi-Region Kubernetes',
      problem: 'Enterprise contracts require high-availability vector indexing. Only 12% of software engineers currently possess verified competency.',
      businessImpact: 'Potential multi-week onboarding lag on $1.2M client pipeline',
      confidenceScore: 89,
      recommendedActions: 'Auto-enroll 24 engineers in NEXUS AI Cloud & Vector Architecture LMS cohort.',
      actionLabel: 'Enroll Cohort in LMS',
      actionKey: 'action_enroll_cohort',
      severity: 'moderate',
    },
    {
      id: 'risk-5',
      category: 'operations',
      title: 'Approval Bottleneck on Principal Architect Requisitions',
      problem: '2 requisitions ($190,000 - $220,000 salary range) pending VP sign-off for 6 days. ATS pipeline halted.',
      businessImpact: 'Loss of qualified candidate pipeline in active funnel',
      confidenceScore: 95,
      recommendedActions: 'Execute executive sign-off or delegate approval authority to Director of Talent.',
      actionLabel: 'Sign Executive Approval',
      actionKey: 'action_sign_approval',
      severity: 'high',
    },
  ];

  const items = customItems || defaultItems;

  const filteredItems = items.filter((item) =>
    selectedCategory === 'all' ? true : item.category === selectedCategory
  );

  const handleAction = async (item: CommandRiskItem) => {
    setExecutingId(item.id);
    try {
      await onExecuteAction?.(item.actionKey);
      setResolvedIds((prev) => new Set(prev).add(item.id));
    } finally {
      setExecutingId(null);
    }
  };

  const getCategoryIcon = (category: CommandRiskItem['category']) => {
    switch (category) {
      case 'workforce':
        return <Users className="h-4 w-4 text-rose-400" />;
      case 'hiring':
        return <Briefcase className="h-4 w-4 text-blue-400" />;
      case 'compliance':
        return <ShieldAlert className="h-4 w-4 text-amber-400" />;
      case 'learning':
        return <GraduationCap className="h-4 w-4 text-cyan-400" />;
      case 'operations':
        return <CheckSquare className="h-4 w-4 text-purple-400" />;
    }
  };

  const getSeverityBadge = (sev: CommandRiskItem['severity']) => {
    switch (sev) {
      case 'critical':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
      case 'high':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
      case 'moderate':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/25';
    }
  };

  return (
    <div
      className={cn(
        'p-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md space-y-5 shadow-overlay',
        className
      )}
    >
      {/* Command Center Title & Category Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FF6B00] text-white shadow-glow">
              <Zap className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Workforce Command Center
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Decisive operational intervention layer across retention, talent funnel, compliance, and velocity bottlenecks
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: 'all', label: 'All Operational Risks' },
            { id: 'workforce', label: 'Workforce' },
            { id: 'hiring', label: 'Hiring' },
            { id: 'compliance', label: 'Compliance' },
            { id: 'learning', label: 'Learning' },
            { id: 'operations', label: 'Approvals' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id as CommandRiskCategory)}
              className={cn(
                'px-3 py-1 text-2xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer select-none',
                selectedCategory === cat.id
                  ? 'bg-[#FF6B00] text-white font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-white hover:bg-[var(--surface-card)]'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Decision Objects Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredItems.map((item) => {
          const isResolved = resolvedIds.has(item.id);
          const isExecuting = executingId === item.id;

          return (
            <div
              key={item.id}
              className={cn(
                'p-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] transition-all flex flex-col justify-between space-y-3 glass-card-hover relative overflow-hidden',
                isResolved && 'opacity-60 border-emerald-500/40 bg-emerald-500/5'
              )}
            >
              {/* Header row: Category, Severity, Confidence */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)]">
                    {getCategoryIcon(item.category)}
                  </div>
                  <span className="text-xs font-bold text-white tracking-tight">
                    {item.title}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={cn('text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border', getSeverityBadge(item.severity))}>
                    {item.severity}
                  </span>
                  <span className="text-2xs font-mono font-medium text-[#FFA64D] bg-[var(--surface-panel)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                    {item.confidenceScore}% confidence
                  </span>
                </div>
              </div>

              {/* Problem Description */}
              <div className="space-y-1">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  <span className="font-semibold text-white">Problem: </span>
                  {item.problem}
                </p>
              </div>

              {/* Business Impact Banner */}
              <div className="p-2.5 rounded-[var(--radius-sm)] bg-[var(--surface-panel)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-2xs">
                <span className="text-[var(--text-muted)] font-medium">Business Impact:</span>
                <span className="text-xs font-bold font-mono text-[#FFA64D]">
                  {item.businessImpact}
                </span>
              </div>

              {/* Recommended Action & Trigger CTA */}
              <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-2xs text-[var(--text-secondary)] max-w-xl">
                  <span className="font-semibold text-white">Recommendation: </span>
                  {item.recommendedActions}
                </p>

                <Button
                  variant={isResolved ? 'success' : 'glow'}
                  size="sm"
                  isLoading={isExecuting}
                  isSuccess={isResolved}
                  disabled={isResolved}
                  onClick={() => handleAction(item)}
                  rightIcon={!isResolved && <ArrowRight className="h-3.5 w-3.5" />}
                  className="text-xs h-8 px-3.5 shrink-0 self-end sm:self-center"
                >
                  {isResolved ? 'Action Deployed' : item.actionLabel}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

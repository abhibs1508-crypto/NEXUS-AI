'use client';

import React from 'react';
import {
  UserPlus,
  Briefcase,
  CalendarCheck,
  GitPullRequest,
  Sparkles,
  Bot,
  X,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { cn } from '../../lib/utils';

export interface QuickActionPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerAction: (actionKey: string) => void;
}

export const QuickActionPanel: React.FC<QuickActionPanelProps> = ({
  isOpen,
  onClose,
  onTriggerAction,
}) => {
  if (!isOpen) return null;

  const actions = [
    {
      id: 'add_employee',
      title: 'Add Employee',
      description: 'Onboard new hire with auto-provisioned identity & partition',
      icon: <UserPlus className="h-5 w-5 text-blue-500" />,
      badge: 'HR Core',
      color: 'hover:border-blue-500/50 hover:bg-blue-500/5',
    },
    {
      id: 'launch_recruitment',
      title: 'Launch Recruitment',
      description: 'Open new headcount requisition or ATS job posting',
      icon: <Briefcase className="h-5 w-5 text-purple-500" />,
      badge: 'ATS Suite',
      color: 'hover:border-purple-500/50 hover:bg-purple-500/5',
    },
    {
      id: 'approve_leave',
      title: 'Approve Leave',
      description: 'Review pending PTO, sick leave & compensatory time-off',
      icon: <CalendarCheck className="h-5 w-5 text-emerald-500" />,
      badge: '4 Pending',
      badgeVariant: 'warning' as const,
      color: 'hover:border-emerald-500/50 hover:bg-emerald-500/5',
    },
    {
      id: 'create_workflow',
      title: 'Create Workflow',
      description: 'Orchestrate multi-tier approval rules & SLA escalations',
      icon: <GitPullRequest className="h-5 w-5 text-amber-500" />,
      badge: 'Automation',
      color: 'hover:border-amber-500/50 hover:bg-amber-500/5',
    },
    {
      id: 'generate_ai_insight',
      title: 'Generate AI Insight',
      description: 'Run deep neural assessment on retention & flight risk',
      icon: <Sparkles className="h-5 w-5 text-[var(--accent-primary)]" />,
      badge: 'AI Workforce',
      badgeVariant: 'accent' as const,
      color: 'hover:border-[var(--accent-primary)]/50 hover:bg-[var(--accent-primary)]/5',
    },
    {
      id: 'open_executive_copilot',
      title: 'Open Executive Copilot',
      description: 'Strategic C-Suite advisory & headcount forecasting assistant',
      icon: <Bot className="h-5 w-5 text-cyan-500" />,
      badge: 'Active Agent',
      badgeVariant: 'accent' as const,
      color: 'hover:border-cyan-500/50 hover:bg-cyan-500/5',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <Card className="w-full max-w-2xl border-[var(--border-strong)] bg-[var(--surface-card)] shadow-2xl p-6 relative">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-primary)] text-white font-bold text-xs">
              ⚡
            </span>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Quick Action Center</h3>
              <p className="text-2xs text-[var(--text-secondary)]">
                Launch key workforce workflows and strategic modules immediately
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-panel)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
          {actions.map((act) => (
            <div
              key={act.id}
              onClick={() => {
                onTriggerAction(act.id);
                onClose();
              }}
              className={cn(
                'group flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3.5 transition-all cursor-pointer',
                act.color
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-md bg-[var(--surface-card)] border border-[var(--border-subtle)] group-hover:scale-105 transition-transform">
                    {act.icon}
                  </div>
                  <Badge variant={act.badgeVariant || 'default'}>{act.badge}</Badge>
                </div>
                <h4 className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  {act.title}
                </h4>
                <p className="text-2xs text-[var(--text-muted)] mt-1 line-clamp-2">
                  {act.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-[var(--border-subtle)]/50 flex items-center justify-between text-3xs font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                <span>Execute Action</span>
                <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

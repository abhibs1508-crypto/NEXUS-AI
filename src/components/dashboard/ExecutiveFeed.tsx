'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export type FeedCategory = 'all' | 'hires' | 'approvals' | 'ai_alerts' | 'risks';

export interface FeedEvent {
  id: string;
  category: 'hires' | 'approvals' | 'ai_alerts' | 'risks';
  title: string;
  description: string;
  timestamp: string;
  actor?: string;
  role?: string;
  statusBadge?: string;
  actionText?: string;
  onAction?: () => void;
}

export interface ExecutiveFeedProps {
  events?: FeedEvent[];
  className?: string;
}

export const ExecutiveFeed: React.FC<ExecutiveFeedProps> = ({ events: customEvents, className }) => {
  const [selectedCategory, setSelectedCategory] = useState<FeedCategory>('all');

  const defaultEvents: FeedEvent[] = [
    {
      id: 'feed-1',
      category: 'ai_alerts',
      title: 'Retention Risk Signal: Engineering Lead',
      description: 'Flight risk score increased to 88% due to high compensation divergence and reduced commit activity.',
      timestamp: '12m ago',
      actor: 'AI Flight Risk Engine',
      statusBadge: 'Critical',
      actionText: 'Review Retention Plan',
    },
    {
      id: 'feed-2',
      category: 'approvals',
      title: 'Executive Sign-Off: Q4 Staffing Requisition',
      description: 'Principal Solutions Architect ($190,000 - $220,000) awaiting budget approval from VP of Engineering.',
      timestamp: '34m ago',
      actor: 'Marcus Vance',
      statusBadge: 'Urgent',
      actionText: 'Approve Requisition',
    },
    {
      id: 'feed-3',
      category: 'hires',
      title: 'New Hire Onboarded: Senior ML Engineer',
      description: 'Elena Rostova completed Day 1 provisioning and security onboarding with 100% compliance score.',
      timestamp: '1h ago',
      actor: 'Elena Rostova',
      statusBadge: 'Completed',
      actionText: 'View Employee Card',
    },
    {
      id: 'feed-4',
      category: 'risks',
      title: 'Leave Overlap Warning: DevOps On-Call',
      description: '3 of 5 Site Reliability Engineers requested PTO between Dec 24 and Jan 2. Service level risk detected.',
      timestamp: '2h ago',
      actor: 'Attendance Intelligence',
      statusBadge: 'Warning',
      actionText: 'Adjust Coverage',
    },
    {
      id: 'feed-5',
      category: 'approvals',
      title: 'Promotion Proposal: Senior Product Designer',
      description: 'Manager recommendation for Staff Designer role submitted with 4 peer reviews and portfolio audit.',
      timestamp: '3h ago',
      actor: 'Sarah Jenkins',
      statusBadge: 'Pending Review',
      actionText: 'Review Portfolio',
    },
  ];

  const events = customEvents || defaultEvents;

  const filteredEvents = events.filter((e) =>
    selectedCategory === 'all' ? true : e.category === selectedCategory
  );

  const getCategoryIcon = (cat: FeedEvent['category']) => {
    switch (cat) {
      case 'ai_alerts':
        return <Sparkles className="h-4 w-4 text-[#FF6B00]" />;
      case 'approvals':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
      case 'hires':
        return <UserCheck className="h-4 w-4 text-blue-400" />;
      case 'risks':
        return <AlertTriangle className="h-4 w-4 text-rose-400" />;
    }
  };

  const getBadgeStyle = (badge?: string) => {
    if (!badge) return '';
    if (badge === 'Critical' || badge === 'Warning') {
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    }
    if (badge === 'Urgent') {
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    }
    return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
  };

  return (
    <Card className={cn('p-5 space-y-4 shadow-flat', className)}>
      {/* Header and Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Executive Activity & Decision Feed
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            Real-time multi-tenant timeline of approvals, AI anomalies & talent velocity
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'ai_alerts', label: 'AI Alerts' },
            { id: 'approvals', label: 'Approvals' },
            { id: 'hires', label: 'Hires' },
            { id: 'risks', label: 'Risks' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id as FeedCategory)}
              className={cn(
                'px-2.5 py-1 text-2xs font-medium rounded-full transition-colors whitespace-nowrap',
                selectedCategory === tab.id
                  ? 'bg-[var(--accent-primary)] text-white font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card-hover)]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Items */}
      <div className="space-y-3">
        {filteredEvents.map((evt) => (
          <div
            key={evt.id}
            className="p-3.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:border-[var(--border-strong)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                {getCategoryIcon(evt.category)}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{evt.title}</h4>
                  {evt.statusBadge && (
                    <span className={cn('text-3xs font-semibold px-2 py-0.5 rounded-full', getBadgeStyle(evt.statusBadge))}>
                      {evt.statusBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {evt.description}
                </p>
                <div className="mt-1.5 flex items-center gap-3 text-3xs text-[var(--text-muted)]">
                  <span>{evt.actor}</span>
                  <span>•</span>
                  <span>{evt.timestamp}</span>
                </div>
              </div>
            </div>

            {evt.actionText && (
              <div className="shrink-0 self-end sm:self-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={evt.onAction}
                  rightIcon={<ArrowRight className="h-3 w-3" />}
                  className="text-xs h-7 px-2.5"
                >
                  {evt.actionText}
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};

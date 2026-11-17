'use client';

import React, { useState } from 'react';
import {
  Activity,
  UserPlus,
  Calendar,
  Briefcase,
  GitPullRequest,
  Sparkles,
  Bot,
} from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { RecentActivityEvent } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface ActivityFeedWidgetProps {
  activities?: RecentActivityEvent[];
  className?: string;
}

export const ActivityFeedWidget: React.FC<ActivityFeedWidgetProps> = ({
  activities = [],
  className,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Activities' },
    { id: 'new_employee', label: 'Hires' },
    { id: 'workflow_action', label: 'Workflows' },
    { id: 'interview_update', label: 'Interviews' },
    { id: 'recognition', label: 'Recognition' },
    { id: 'ai_alert', label: 'AI Alerts' },
  ];

  const filtered = activities.filter((act) =>
    selectedCategory === 'all' ? true : act.category === selectedCategory
  );

  const getCategoryIcon = (cat: RecentActivityEvent['category']) => {
    switch (cat) {
      case 'new_employee':
        return <UserPlus className="h-3.5 w-3.5 text-blue-400" />;
      case 'leave_request':
        return <Calendar className="h-3.5 w-3.5 text-emerald-400" />;
      case 'interview_update':
        return <Briefcase className="h-3.5 w-3.5 text-purple-400" />;
      case 'workflow_action':
        return <GitPullRequest className="h-3.5 w-3.5 text-amber-400" />;
      case 'recognition':
        return <Sparkles className="h-3.5 w-3.5 text-rose-400" />;
      case 'ai_alert':
        return <Bot className="h-3.5 w-3.5 text-[var(--accent-primary)]" />;
    }
  };

  const getCategoryBadge = (cat: RecentActivityEvent['category']) => {
    switch (cat) {
      case 'new_employee':
        return <Badge variant="default" className="text-3xs">Hire</Badge>;
      case 'leave_request':
        return <Badge variant="default" className="text-3xs">Leave</Badge>;
      case 'interview_update':
        return <Badge variant="accent" className="text-3xs">ATS</Badge>;
      case 'workflow_action':
        return <Badge variant="warning" className="text-3xs">Workflow</Badge>;
      case 'recognition':
        return <Badge variant="success" className="text-3xs">Kudos</Badge>;
      case 'ai_alert':
        return <Badge variant="accent" className="text-3xs">AI Insight</Badge>;
    }
  };

  return (
    <Card className={cn('p-5 space-y-4', className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-panel)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
            <Activity className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">Recent Organizational Activity</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">Live audit trail across workforce domains</p>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                'rounded-md px-2 py-0.5 text-3xs font-medium transition-colors whitespace-nowrap',
                selectedCategory === cat.id
                  ? 'bg-[var(--accent-primary)] text-white font-semibold'
                  : 'bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-8 text-2xs text-[var(--text-muted)]">
            No events found for this filter.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 transition-colors hover:border-[var(--border-strong)] text-2xs"
            >
              <div className="mt-0.5 p-1.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-subtle)] shrink-0">
                {getCategoryIcon(item.category)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[var(--text-primary)] leading-snug">
                    {item.title}
                  </p>
                  <span className="text-3xs font-mono text-[var(--text-muted)] shrink-0">
                    {item.timeAgo}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-3xs text-[var(--text-secondary)]">
                  <span className="font-medium text-[var(--text-primary)]">{item.actor.name}</span>
                  {item.actor.role && <span>({item.actor.role})</span>}
                  {item.target && (
                    <>
                      <span>&bull;</span>
                      <span className="text-[var(--text-muted)]">{item.target}</span>
                    </>
                  )}
                  <span className="ml-auto">{getCategoryBadge(item.category)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

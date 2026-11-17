'use client';

import React from 'react';
import {
  Sparkles,
  TrendingDown,
  Award,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { AiWorkforceInsight } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface AiInsightsPanelProps {
  insights?: AiWorkforceInsight[];
  onActionClick?: (insight: AiWorkforceInsight) => void;
  className?: string;
}

export const AiInsightsPanel: React.FC<AiInsightsPanelProps> = ({
  insights,
  onActionClick,
  className,
}) => {
  if (!insights || insights.length === 0) return null;

  const getSeverityIcon = (type: AiWorkforceInsight['type']) => {
    switch (type) {
      case 'attrition':
        return <TrendingDown className="h-4 w-4 text-rose-500" />;
      case 'promotion':
        return <Award className="h-4 w-4 text-emerald-500" />;
      case 'anomaly':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case 'skill_gap':
        return <Lightbulb className="h-4 w-4 text-cyan-500" />;
      default:
        return <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />;
    }
  };

  const getSeverityBorder = (sev: AiWorkforceInsight['severity']) => {
    switch (sev) {
      case 'critical':
        return 'border-l-4 border-l-rose-500 bg-rose-500/5';
      case 'warning':
        return 'border-l-4 border-l-amber-500 bg-amber-500/5';
      case 'success':
        return 'border-l-4 border-l-emerald-500 bg-emerald-500/5';
      case 'info':
        return 'border-l-4 border-l-cyan-500 bg-cyan-500/5';
    }
  };

  return (
    <Card className={cn('p-5 space-y-4 relative overflow-hidden', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">AI Workforce Intelligence</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">Neural flight-risk, readiness & organizational anomalies</p>
          </div>
        </div>
        <Badge variant="accent" dot className="text-2xs font-semibold">
          Active Neural Inference
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {insights.map((ins) => (
          <div
            key={ins.id}
            className={cn(
              'rounded-lg border border-[var(--border-subtle)] p-4 transition-all hover:border-[var(--border-strong)] flex flex-col justify-between space-y-3',
              getSeverityBorder(ins.severity)
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5">
                  <div className="p-1 rounded bg-[var(--surface-card)] border border-[var(--border-subtle)]">
                    {getSeverityIcon(ins.type)}
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {ins.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {ins.metricDelta && (
                    <Badge variant={ins.severity === 'critical' ? 'danger' : 'default'} className="text-3xs font-mono font-semibold">
                      {ins.metricDelta}
                    </Badge>
                  )}
                  <span className="text-3xs font-mono text-[var(--text-muted)]">
                    {ins.confidenceScore}% conf
                  </span>
                </div>
              </div>

              <p className="text-2xs text-[var(--text-secondary)] leading-relaxed">
                {ins.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]/40 text-3xs text-[var(--text-muted)]">
              <span>{ins.department} &bull; {ins.timestamp}</span>
              {ins.actionText && (
                <button
                  onClick={() => onActionClick && onActionClick(ins)}
                  className="font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                >
                  {ins.actionText}
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

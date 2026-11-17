'use client';

import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { cn } from '../../lib/utils';

export interface AiRecommendationCardProps {
  id: string;
  title: string;
  summary: string;
  category: 'attrition' | 'promotion' | 'recruitment' | 'anomaly' | 'skill_gap';
  riskLevel: 'critical' | 'high' | 'moderate' | 'low';
  confidencePercentage: number;
  businessImpact: string;
  recommendedAction: string;
  actionLabel?: string;
  onExecuteAction?: (id: string) => void;
  className?: string;
}

export const AiRecommendationCard: React.FC<AiRecommendationCardProps> = ({
  id,
  title,
  summary,
  category,
  riskLevel,
  confidencePercentage,
  businessImpact,
  recommendedAction,
  actionLabel = 'Execute Recommendation',
  onExecuteAction,
  className,
}) => {
  const [isExecuting, setIsExecuting] = React.useState(false);
  const [isExecuted, setIsExecuted] = React.useState(false);

  const riskBadge = {
    critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    high: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    moderate: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  }[riskLevel];

  const handleAction = async () => {
    setIsExecuting(true);
    try {
      await onExecuteAction?.(id);
      setIsExecuted(true);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <Card
      className={cn(
        'p-5 border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[#FF6B00]/40 transition-all duration-200 card-3d-depth flex flex-col justify-between space-y-4 relative overflow-hidden',
        className
      )}
    >
      {/* Background Neural Shimmer */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#FF6B00]/5 blur-3xl" />

      <div>
        {/* Header row: Category, Risk, Confidence */}
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/25">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {category.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className={cn('text-3xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border', riskBadge)}>
              {riskLevel} risk
            </span>
            <span className="text-2xs font-mono font-medium text-[var(--accent-secondary)]">
              {confidencePercentage}% conf.
            </span>
          </div>
        </div>

        {/* Title & Summary */}
        <h4 className="text-sm font-bold text-[var(--text-primary)] tracking-tight mt-1">
          {title}
        </h4>
        <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
          {summary}
        </p>

        {/* Business Impact Metric */}
        <div className="mt-3 p-2.5 rounded-[var(--radius-sm)] bg-[var(--surface-panel)] border border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-2xs font-medium text-[var(--text-muted)]">Est. Business Impact</span>
          <span className="text-xs font-semibold text-emerald-400 font-mono">
            {businessImpact}
          </span>
        </div>

        {/* Recommended Action */}
        <div className="mt-2 text-2xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Recommended: </span>
          {recommendedAction}
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
        <span className="text-3xs text-[var(--text-muted)]">Grounded with Qdrant vector memory</span>
        <Button
          variant={isExecuted ? 'success' : 'primary'}
          size="sm"
          isLoading={isExecuting}
          isSuccess={isExecuted}
          onClick={handleAction}
          rightIcon={!isExecuted && <ArrowRight className="h-3.5 w-3.5" />}
        >
          {isExecuted ? 'Action Applied' : actionLabel}
        </Button>
      </div>
    </Card>
  );
};

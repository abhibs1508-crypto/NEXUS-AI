import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from './Card';
import { cn } from '../../lib/utils';

export interface MetricCardProps {
  title: string;
  value: string | number;
  delta?: {
    value: string;
    trend: 'up' | 'down' | 'neutral';
    label?: string;
  };
  icon?: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  delta,
  icon,
  subtitle,
  className,
}) => {
  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{title}</span>
        {icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-panel)] text-[var(--accent-primary)] border border-[var(--border-subtle)]">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)] font-mono">
          {value}
        </span>

        {delta && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-semibold',
              delta.trend === 'up' && 'text-[var(--color-success)]',
              delta.trend === 'down' && 'text-[var(--color-danger)]',
              delta.trend === 'neutral' && 'text-[var(--text-muted)]'
            )}
          >
            {delta.trend === 'up' && <TrendingUp className="h-3.5 w-3.5" />}
            {delta.trend === 'down' && <TrendingDown className="h-3.5 w-3.5" />}
            {delta.trend === 'neutral' && <Minus className="h-3.5 w-3.5" />}
            {delta.value}
          </span>
        )}
      </div>

      {(subtitle || delta?.label) && (
        <p className="mt-1 text-2xs text-[var(--text-muted)]">
          {delta?.label || subtitle}
        </p>
      )}
    </Card>
  );
};

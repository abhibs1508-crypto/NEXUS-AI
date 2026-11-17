'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from './Card';
import { cn } from '../../lib/utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  delta?: {
    value: string | number;
    trend: 'up' | 'down' | 'neutral';
    label?: string;
  };
  icon?: React.ReactNode;
  subtitle?: string;
  sparklineData?: number[];
  colorTheme?: 'default' | 'orange' | 'blue' | 'emerald' | 'purple' | 'amber';
  className?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  delta,
  icon,
  subtitle,
  sparklineData,
  colorTheme = 'default',
  className,
  onClick,
}) => {
  const themeBorder = {
    default: 'hover:border-[var(--border-strong)]',
    orange: 'hover:border-[#FF6B00]/40 group-hover:border-[#FF6B00]/40',
    blue: 'hover:border-blue-500/40',
    emerald: 'hover:border-emerald-500/40',
    purple: 'hover:border-purple-500/40',
    amber: 'hover:border-amber-500/40',
  }[colorTheme];

  const themeIconBg = {
    default: 'bg-[var(--surface-elevated)] text-[var(--text-secondary)]',
    orange: 'bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/20',
    blue: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  }[colorTheme];

  return (
    <Card
      hoverable={Boolean(onClick)}
      onClick={onClick}
      className={cn(
        'group p-5 relative overflow-hidden transition-all duration-200 card-3d-depth',
        themeBorder,
        className
      )}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)] tracking-wide uppercase">
          {title}
        </span>
        {icon && (
          <div className={cn('flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)]', themeIconBg)}>
            {icon}
          </div>
        )}
      </div>

      {/* Main Metric Value */}
      <div className="mt-3 flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-mono">
            {value}
          </span>

          {delta && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full',
                delta.trend === 'up' && 'text-emerald-400 bg-emerald-500/10',
                delta.trend === 'down' && 'text-rose-400 bg-rose-500/10',
                delta.trend === 'neutral' && 'text-[var(--text-muted)] bg-[var(--surface-panel)]'
              )}
            >
              {delta.trend === 'up' && <TrendingUp className="h-3 w-3" />}
              {delta.trend === 'down' && <TrendingDown className="h-3 w-3" />}
              {delta.trend === 'neutral' && <Minus className="h-3 w-3" />}
              {delta.value}
            </span>
          )}
        </div>

        {/* Mini SVG Sparkline */}
        {sparklineData && sparklineData.length > 1 && (
          <div className="h-6 w-16 opacity-75 group-hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 64 24" className="w-full h-full overflow-visible">
              <path
                d={generateSparklinePath(sparklineData, 64, 24)}
                fill="none"
                stroke={colorTheme === 'orange' ? '#FF6B00' : 'currentColor'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[var(--accent-primary)]"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Subtitle / Delta Label */}
      {(subtitle || delta?.label) && (
        <p className="mt-2 text-2xs text-[var(--text-muted)] truncate">
          {delta?.label || subtitle}
        </p>
      )}

      {/* Subtle Glow Accent */}
      {colorTheme === 'orange' && (
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-[#FF6B00]/10 blur-2xl group-hover:bg-[#FF6B00]/20 transition-all" />
      )}
    </Card>
  );
};

function generateSparklinePath(data: number[], width: number, height: number): string {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1);

  return data
    .map((val, i) => {
      const x = i * step;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

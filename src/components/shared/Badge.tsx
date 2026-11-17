import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  styleType?: 'solid' | 'subtle' | 'outline';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  styleType = 'subtle',
  dot = false,
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-medium tracking-wide transition-colors';

  const variants = {
    default: {
      solid: 'bg-[var(--surface-card-hover)] text-[var(--text-primary)]',
      subtle: 'bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]',
      outline: 'border border-[var(--border-strong)] text-[var(--text-primary)] bg-transparent',
    },
    accent: {
      solid: 'bg-[var(--accent-primary)] text-white',
      subtle: 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] border border-[rgba(255,107,0,0.3)]',
      outline: 'border border-[var(--accent-primary)] text-[var(--accent-primary)] bg-transparent',
    },
    success: {
      solid: 'bg-[var(--color-success)] text-white',
      subtle: 'bg-[var(--color-success-surface)] text-[var(--color-success)] border border-[rgba(16,185,129,0.3)]',
      outline: 'border border-[var(--color-success)] text-[var(--color-success)] bg-transparent',
    },
    warning: {
      solid: 'bg-[var(--color-warning)] text-white',
      subtle: 'bg-[var(--color-warning-surface)] text-[var(--color-warning)] border border-[rgba(245,158,11,0.3)]',
      outline: 'border border-[var(--color-warning)] text-[var(--color-warning)] bg-transparent',
    },
    danger: {
      solid: 'bg-[var(--color-danger)] text-white',
      subtle: 'bg-[var(--color-danger-surface)] text-[var(--color-danger)] border border-[rgba(239,68,68,0.3)]',
      outline: 'border border-[var(--color-danger)] text-[var(--color-danger)] bg-transparent',
    },
    info: {
      solid: 'bg-[var(--color-info)] text-white',
      subtle: 'bg-[var(--color-info-surface)] text-[var(--color-info)] border border-[rgba(59,130,246,0.3)]',
      outline: 'border border-[var(--color-info)] text-[var(--color-info)] bg-transparent',
    },
  };

  const dotColors = {
    default: 'bg-[var(--text-muted)]',
    accent: 'bg-[var(--accent-primary)]',
    success: 'bg-[var(--color-success)]',
    warning: 'bg-[var(--color-warning)]',
    danger: 'bg-[var(--color-danger)]',
    info: 'bg-[var(--color-info)]',
  };

  return (
    <span className={cn(baseStyles, variants[variant][styleType], className)} {...props}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  );
};

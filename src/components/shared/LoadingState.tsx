import React from 'react';
import { cn } from '../../lib/utils';

export interface LoadingStateProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'Loading data...',
  size = 'md',
  className,
}) => {
  const spinnerSizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center p-8 gap-3', className)}>
      <div
        className={cn(
          'animate-spin rounded-full border-[var(--border-subtle)] border-t-[var(--accent-primary)]',
          spinnerSizes[size]
        )}
      />
      {label && <p className="text-xs text-[var(--text-secondary)]">{label}</p>}
    </div>
  );
};

'use client';

import React, { useMemo } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface PasswordCriterion {
  id: string;
  label: string;
  passed: boolean;
}

export interface PasswordStrengthResult {
  score: number; // 0 to 5
  percentage: number;
  label: 'Too Weak' | 'Weak' | 'Medium' | 'Strong' | 'Enterprise Grade';
  colorClass: string;
  barColor: string;
  criteria: PasswordCriterion[];
  isValid: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const criteria: PasswordCriterion[] = [
    {
      id: 'length',
      label: 'At least 8 characters long (max 128)',
      passed: password.length >= 8 && password.length <= 128,
    },
    {
      id: 'uppercase',
      label: 'At least one uppercase letter (A-Z)',
      passed: /[A-Z]/.test(password),
    },
    {
      id: 'lowercase',
      label: 'At least one lowercase letter (a-z)',
      passed: /[a-z]/.test(password),
    },
    {
      id: 'number',
      label: 'At least one numeric digit (0-9)',
      passed: /[0-9]/.test(password),
    },
    {
      id: 'special',
      label: 'At least one special character (!@#$%^&*...)',
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const score = criteria.filter((c) => c.passed).length;
  const percentage = Math.round((score / 5) * 100);

  let label: PasswordStrengthResult['label'] = 'Too Weak';
  let colorClass = 'text-[var(--color-danger)]';
  let barColor = 'bg-[var(--color-danger)]';

  if (score === 5) {
    label = 'Enterprise Grade';
    colorClass = 'text-[var(--color-success)]';
    barColor = 'bg-[var(--color-success)]';
  } else if (score >= 4) {
    label = 'Strong';
    colorClass = 'text-[var(--color-success)]';
    barColor = 'bg-[var(--color-success)]';
  } else if (score >= 3) {
    label = 'Medium';
    colorClass = 'text-[var(--color-warning)]';
    barColor = 'bg-[var(--color-warning)]';
  } else if (score >= 1) {
    label = 'Weak';
    colorClass = 'text-[var(--color-danger)]';
    barColor = 'bg-[var(--color-danger)]';
  }

  return {
    score,
    percentage,
    label,
    colorClass,
    barColor,
    criteria,
    isValid: score === 5,
  };
}

export interface PasswordStrengthMeterProps {
  password: string;
  showCriteria?: boolean;
  className?: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  showCriteria = true,
  className,
}) => {
  const result = useMemo(() => evaluatePasswordStrength(password), [password]);

  if (!password) {
    return null;
  }

  return (
    <div className={cn('space-y-2.5 pt-1.5', className)} aria-live="polite">
      {/* Progress Bar & Label */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--text-secondary)] font-medium">Password Policy:</span>
        <span className={cn('font-semibold font-mono', result.colorClass)}>{result.label}</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)]">
        <div
          className={cn('h-full transition-all duration-300', result.barColor)}
          style={{ width: `${result.percentage}%` }}
          role="progressbar"
          aria-valuenow={result.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      {/* Criteria Checklist */}
      {showCriteria && (
        <ul className="space-y-1.5 pt-1 text-2xs text-[var(--text-secondary)]">
          {result.criteria.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              {item.passed ? (
                <Check className="h-3.5 w-3.5 text-[var(--color-success)] shrink-0" />
              ) : (
                <X className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
              )}
              <span className={item.passed ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-muted)]'}>
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

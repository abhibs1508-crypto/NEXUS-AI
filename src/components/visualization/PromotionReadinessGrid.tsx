'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface PromotionCandidate {
  id: string;
  name: string;
  currentRole: string;
  targetRole: string;
  department: string;
  performanceScore: number; // 0 - 100
  leadershipReadiness: number; // 0 - 100
  status: 'Ready for Review' | 'Committee Scheduled' | 'Docket Approved';
}

export interface PromotionReadinessGridProps {
  candidates?: PromotionCandidate[];
  onOpenDocket?: (candidate: PromotionCandidate) => void;
  className?: string;
}

export const PromotionReadinessGrid: React.FC<PromotionReadinessGridProps> = ({
  candidates: customCandidates,
  onOpenDocket,
  className,
}) => {
  const defaultCandidates: PromotionCandidate[] = [
    {
      id: 'cand-1',
      name: 'Elena Rostova',
      currentRole: 'Senior ML Engineer',
      targetRole: 'Staff ML Architect',
      department: 'Core Platform Engineering',
      performanceScore: 98,
      leadershipReadiness: 94,
      status: 'Ready for Review',
    },
    {
      id: 'cand-2',
      name: 'Marcus Vance',
      currentRole: 'Lead Account Executive',
      targetRole: 'Director of Enterprise Sales',
      department: 'Enterprise Sales',
      performanceScore: 96,
      leadershipReadiness: 91,
      status: 'Ready for Review',
    },
    {
      id: 'cand-3',
      name: 'Sarah Jenkins',
      currentRole: 'Senior Product Designer',
      targetRole: 'Staff Product Designer',
      department: 'Product & Design',
      performanceScore: 95,
      leadershipReadiness: 92,
      status: 'Committee Scheduled',
    },
  ];

  const candidates = customCandidates || defaultCandidates;

  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md space-y-4 shadow-flat',
        className
      )}
    >
      <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Promotion Readiness & Succession Matrix
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            High-velocity talent quadrant ready for executive promotion docket sign-off
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
          3 Candidates Docket-Ready
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {candidates.map((cand) => (
          <div
            key={cand.id}
            className="p-3.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[#FF6B00]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-sm">
                {cand.name.split(' ').map((n) => n[0]).join('')}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{cand.name}</h4>
                  <span className="text-3xs font-medium text-[var(--text-muted)]">&bull; {cand.department}</span>
                </div>
                <div className="mt-0.5 text-2xs text-[var(--text-secondary)] flex items-center gap-1.5">
                  <span className="text-[var(--text-muted)]">{cand.currentRole}</span>
                  <span className="text-[#FF6B00] font-bold">&rarr;</span>
                  <span className="font-semibold text-emerald-400">{cand.targetRole}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 self-end sm:self-center">
              <div className="text-right text-3xs font-mono">
                <span className="text-emerald-400 font-bold">{cand.performanceScore}% Perf.</span>
                <span className="mx-1 text-[var(--text-muted)]">&bull;</span>
                <span className="text-[#FFA64D] font-bold">{cand.leadershipReadiness}% Leadership</span>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOpenDocket?.(cand)}
                rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                className="text-xs h-7 px-2.5 border-emerald-500/30 hover:border-emerald-500/60"
              >
                Sign Docket
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

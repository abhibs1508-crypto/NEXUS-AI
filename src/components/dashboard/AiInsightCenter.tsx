'use client';

import React, { useState } from 'react';
import { BrainCircuit, RefreshCw, Zap } from 'lucide-react';
import { AiRecommendationCard } from '../shared/AiRecommendationCard';
import { Button } from '../shared/Button';
import { cn } from '../../lib/utils';

export interface AiInsightItem {
  id: string;
  title: string;
  summary: string;
  category: 'attrition' | 'promotion' | 'recruitment' | 'anomaly' | 'skill_gap';
  riskLevel: 'critical' | 'high' | 'moderate' | 'low';
  confidencePercentage: number;
  businessImpact: string;
  recommendedAction: string;
  actionLabel?: string;
}

export interface AiInsightCenterProps {
  insights?: AiInsightItem[];
  onTriggerReanalysis?: () => void;
  className?: string;
}

export const AiInsightCenter: React.FC<AiInsightCenterProps> = ({
  insights: customInsights,
  onTriggerReanalysis,
  className,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const defaultInsights: AiInsightItem[] = [
    {
      id: 'ins-1',
      title: 'High Flight Risk in Core Platform Engineering',
      summary: '3 Senior Distributed Systems Engineers show 89% flight risk probability based on market comp divergence, declining collaboration density, and recent external profile indexing.',
      category: 'attrition',
      riskLevel: 'critical',
      confidencePercentage: 94,
      businessImpact: '$420,000 estimated replacement & velocity loss',
      recommendedAction: 'Trigger compensation adjustment workflow and schedule executive 1:1 check-in.',
      actionLabel: 'Initiate Retention Package',
    },
    {
      id: 'ins-2',
      title: 'Ready for Advancement: Engineering Management Pipeline',
      summary: 'Elena Rostova exceeded all Level 5 performance metrics for 3 consecutive quarters with 98% peer satisfaction and leadership scores.',
      category: 'promotion',
      riskLevel: 'low',
      confidencePercentage: 96,
      businessImpact: '+18% team throughput & zero attrition in squad',
      recommendedAction: 'Nominate for Staff Architect promotion committee review.',
      actionLabel: 'Submit Promotion Docket',
    },
    {
      id: 'ins-3',
      title: 'Recruitment Funnel Velocity Anomaly in EMEA Sales',
      summary: 'Candidate time-to-offer lengthened by 14 days in London Enterprise Sales. Interviewer feedback turnaround times increased by 48 hours.',
      category: 'recruitment',
      riskLevel: 'high',
      confidencePercentage: 91,
      businessImpact: 'Risk of losing 2 top-tier account executive candidates',
      recommendedAction: 'Fast-track final executive round and dispatch automatic reminder to hiring panel.',
      actionLabel: 'Accelerate ATS Pipeline',
    },
    {
      id: 'ins-4',
      title: 'Emerging Cloud Kubernetes & LLM Architecture Skill Gap',
      summary: '4 upcoming Q1 customer deployments require multi-region Kubernetes and vector database optimization. Only 12% of current engineers possess certified mastery.',
      category: 'skill_gap',
      riskLevel: 'moderate',
      confidencePercentage: 88,
      businessImpact: 'Potential 3-week deployment lag on enterprise contracts',
      recommendedAction: 'Auto-enroll 24 engineers in NEXUS AI Cloud & Vector Architecture LMS cohort.',
      actionLabel: 'Enroll Cohort in LMS',
    },
  ];

  const insights = customInsights || defaultInsights;

  const filtered = insights.filter((item) =>
    selectedFilter === 'all' ? true : item.category === selectedFilter
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onTriggerReanalysis?.();
    } finally {
      setTimeout(() => setIsRefreshing(false), 800);
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Top Banner: Neural Control Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[var(--radius-lg)] border border-[#FF6B00]/30 bg-gradient-to-r from-[#171D28] via-[#12161F] to-[#0B0D12]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6B00] text-white shadow-glow">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-white tracking-tight">
                AI Workforce Intelligence Center
              </h3>
              <span className="inline-flex items-center gap-1 text-3xs font-semibold px-2 py-0.5 rounded-full bg-[#FF6B00]/20 text-[#FFA64D] border border-[#FF6B00]/40">
                <Zap className="h-3 w-3" />
                Qdrant Neural Grounding
              </span>
            </div>
            <p className="text-2xs text-[var(--text-secondary)]">
              Continuous vector embedding inference across employee sentiment, compensation, and ATS pipelines
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          <div className="hidden md:flex items-center gap-1">
            {['all', 'attrition', 'promotion', 'recruitment', 'skill_gap'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={cn(
                  'px-2.5 py-1 text-2xs font-medium rounded-full transition-colors capitalize',
                  selectedFilter === cat
                    ? 'bg-[#FF6B00] text-white font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
                )}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />}
          >
            Re-run Neural Scan
          </Button>
        </div>
      </div>

      {/* Grid of AI Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <AiRecommendationCard key={item.id} {...item} />
        ))}
      </div>
    </div>
  );
};

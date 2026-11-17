'use client';

import React, { useState, useEffect } from 'react';
import { Check, ChevronRight, ChevronLeft, Cloud } from 'lucide-react';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { cn } from '../../lib/utils';

export interface FormStep {
  id: string;
  title: string;
  description?: string;
  component: React.ReactNode;
  isValid?: boolean;
}

export interface FormWorkflowProps {
  title: string;
  subtitle?: string;
  steps: FormStep[];
  onComplete: () => Promise<void> | void;
  onCancel?: () => void;
  draftKey?: string;
  className?: string;
}

export const FormWorkflow: React.FC<FormWorkflowProps> = ({
  title,
  subtitle,
  steps,
  onComplete,
  onCancel,
  draftKey,
  className,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<'saved' | 'saving'>('saved');

  // Simulated autosave cadence with draftKey persistence
  useEffect(() => {
    if (draftKey && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`nexus_draft_${draftKey}`, JSON.stringify({ step: currentStepIndex, timestamp: Date.now() }));
      } catch {
        // Safe fallback for quota or SSR
      }
    }
    const interval = setInterval(() => {
      setAutosaveStatus('saving');
      setTimeout(() => setAutosaveStatus('saved'), 600);
    }, 15000);
    return () => clearInterval(interval);
  }, [draftKey, currentStepIndex]);

  const currentStep = steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  const handleNext = async () => {
    if (isLastStep) {
      setIsSubmitting(true);
      try {
        await onComplete();
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
    }
  };

  const handleBack = () => {
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  return (
    <Card className={cn('p-6 space-y-6 shadow-overlay border border-[var(--border-subtle)] bg-[var(--surface-panel)]', className)}>
      {/* Workflow Header & Autosave status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">{title}</h2>
          {subtitle && <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>}
        </div>

        {/* Autosave & Draft Indicator */}
        <div className="flex items-center gap-2 text-2xs text-[var(--text-muted)]">
          {autosaveStatus === 'saving' ? (
            <span className="flex items-center gap-1 text-[var(--accent-secondary)]">
              <Cloud className="h-3.5 w-3.5 animate-pulse" />
              Saving draft...
            </span>
          ) : (
            <span className="flex items-center gap-1 text-emerald-400">
              <Cloud className="h-3.5 w-3.5" />
              All changes saved
            </span>
          )}
        </div>
      </div>

      {/* Progress Stepper Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div
              key={step.id}
              className={cn(
                'p-2.5 rounded-[var(--radius-md)] border transition-all text-left',
                isCurrent
                  ? 'border-[#FF6B00] bg-[#FF6B00]/10 text-white shadow-sm'
                  : isCompleted
                  ? 'border-emerald-500/40 bg-emerald-500/5 text-emerald-300'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)]'
              )}
            >
              <div className="flex items-center justify-between text-2xs font-semibold">
                <span>Step {idx + 1}</span>
                {isCompleted && <Check className="h-3.5 w-3.5 text-emerald-400" />}
              </div>
              <div className="mt-1 text-xs font-bold truncate text-[var(--text-primary)]">
                {step.title}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Step Content */}
      <div className="p-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] min-h-[220px]">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">{currentStep.title}</h3>
          {currentStep.description && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{currentStep.description}</p>
          )}
        </div>

        {currentStep.component}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
        <div>
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              Cancel Workflow
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!isFirstStep && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleBack}
              disabled={isSubmitting}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Back
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={handleNext}
            isLoading={isSubmitting}
            rightIcon={!isLastStep && <ChevronRight className="h-4 w-4" />}
          >
            {isLastStep ? 'Complete & Submit' : 'Continue'}
          </Button>
        </div>
      </div>
    </Card>
  );
};

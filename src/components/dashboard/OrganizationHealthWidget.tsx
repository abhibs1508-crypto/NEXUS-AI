import React from 'react';
import { ShieldCheck, AlertTriangle, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { OrganizationHealthScore, RiskLevel } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface OrganizationHealthWidgetProps {
  data?: OrganizationHealthScore;
  className?: string;
}

export const OrganizationHealthWidget: React.FC<OrganizationHealthWidgetProps> = ({
  data,
  className,
}) => {
  if (!data) return null;

  const getClassificationBadge = (classification: RiskLevel) => {
    switch (classification) {
      case 'Excellent':
        return (
          <Badge variant="success" dot className="font-semibold text-2xs">
            Risk: Excellent (Stable)
          </Badge>
        );
      case 'Good':
        return (
          <Badge variant="accent" dot className="font-semibold text-2xs">
            Risk: Good (Managed)
          </Badge>
        );
      case 'Watch':
        return (
          <Badge variant="warning" dot className="font-semibold text-2xs">
            Risk: Watch (Elevated)
          </Badge>
        );
      case 'Critical':
        return (
          <Badge variant="danger" dot className="font-semibold text-2xs">
            Risk: Critical (Action Required)
          </Badge>
        );
    }
  };

  return (
    <Card className={cn('p-5 space-y-5', className)}>
      {/* Header with Classification */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold">Organization Health Index</CardTitle>
            <p className="text-3xs text-[var(--text-secondary)]">Composite stability & governance score</p>
          </div>
        </div>
        {getClassificationBadge(data.classification)}
      </div>

      {/* Main Score & Sub-Indices */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Score Display (Gauge Representation) */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-center relative overflow-hidden">
          <div className="text-4xl font-black font-mono tracking-tight text-[var(--text-primary)]">
            {data.score}
            <span className="text-base font-semibold text-[var(--text-muted)]">/100</span>
          </div>
          <span className="mt-1 text-2xs font-semibold text-[var(--color-success)] flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> +2.4 pts vs Q3
          </span>
          <div className="w-full mt-3 bg-[var(--surface-card)] rounded-full h-2 border border-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--color-success)] transition-all duration-500"
              style={{ width: `${data.score}%` }}
            />
          </div>
          <span className="mt-2 text-3xs font-medium text-[var(--text-muted)]">
            Overall Workforce Resilience
          </span>
        </div>

        {/* 4 Pillars Breakdown */}
        <div className="md:col-span-8 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
            <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">
              Stability Score
            </span>
            <div className="mt-1 text-lg font-bold font-mono text-[var(--text-primary)]">
              {data.workforceStabilityScore}%
            </div>
            <div className="w-full mt-1.5 bg-[var(--surface-card)] rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${data.workforceStabilityScore}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
            <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">
              Compliance Status
            </span>
            <div className="mt-1 text-lg font-bold font-mono text-[var(--text-primary)]">
              {data.complianceStatus}%
            </div>
            <div className="w-full mt-1.5 bg-[var(--surface-card)] rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${data.complianceStatus}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
            <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">
              Flight Risk Exposure
            </span>
            <div className="mt-1 text-lg font-bold font-mono text-emerald-400">
              {data.flightRiskExposure}%
            </div>
            <div className="w-full mt-1.5 bg-[var(--surface-card)] rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full"
                style={{ width: `${data.flightRiskExposure * 5}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
            <span className="text-3xs font-semibold uppercase text-[var(--text-muted)]">
              Skill Readiness
            </span>
            <div className="mt-1 text-lg font-bold font-mono text-[var(--accent-primary)]">
              {data.skillReadiness}%
            </div>
            <div className="w-full mt-1.5 bg-[var(--surface-card)] rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] rounded-full"
                style={{ width: `${data.skillReadiness}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Health Risk & Diagnostic Indicators */}
      <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
        <span className="text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Real-time Risk Diagnostics
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {data.indicators.map((ind, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 text-2xs"
            >
              {ind.status === 'optimal' && (
                <CheckCircle2 className="h-4 w-4 text-[var(--color-success)] shrink-0 mt-0.5" />
              )}
              {ind.status === 'warning' && (
                <AlertTriangle className="h-4 w-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
              )}
              {ind.status === 'alert' && (
                <AlertCircle className="h-4 w-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--text-primary)] truncate">
                    {ind.name}
                  </span>
                  <span className="font-mono font-medium text-[var(--accent-primary)] text-3xs">
                    {ind.value}
                  </span>
                </div>
                <p className="text-3xs text-[var(--text-muted)] mt-0.5 line-clamp-1">
                  {ind.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

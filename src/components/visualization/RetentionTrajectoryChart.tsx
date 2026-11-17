'use client';

import React, { useState } from 'react';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface RetentionTrajectoryPoint {
  month: string;
  rate: number;
  benchmark: number;
  atRiskCount: number;
}

export interface RetentionTrajectoryChartProps {
  data?: RetentionTrajectoryPoint[];
  className?: string;
}

export const RetentionTrajectoryChart: React.FC<RetentionTrajectoryChartProps> = ({
  data: customData,
  className,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const defaultData: RetentionTrajectoryPoint[] = [
    { month: 'Jun', rate: 96.2, benchmark: 95.0, atRiskCount: 8 },
    { month: 'Jul', rate: 96.8, benchmark: 95.0, atRiskCount: 6 },
    { month: 'Aug', rate: 95.4, benchmark: 95.0, atRiskCount: 11 },
    { month: 'Sep', rate: 97.1, benchmark: 95.0, atRiskCount: 4 },
    { month: 'Oct', rate: 97.8, benchmark: 95.0, atRiskCount: 3 },
    { month: 'Nov', rate: 97.6, benchmark: 95.0, atRiskCount: 5 },
  ];

  const data = customData || defaultData;

  const minRate = 94.0;
  const maxRate = 99.0;
  const width = 500;
  const height = 160;
  const paddingX = 40;
  const paddingY = 24;

  const getX = (index: number) =>
    paddingX + (index * (width - paddingX * 2)) / (data.length - 1);
  const getY = (val: number) =>
    height - paddingY - ((val - minRate) / (maxRate - minRate)) * (height - paddingY * 2);

  // Generate SVG path points
  const points = data.map((d, i) => `${getX(i)},${getY(d.rate)}`).join(' ');
  const areaPoints = `${getX(0)},${height - paddingY} ${points} ${getX(data.length - 1)},${height - paddingY}`;
  const benchmarkY = getY(95.0);

  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md space-y-4 shadow-flat',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Workforce Retention & Attrition Trajectory
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            6-month enterprise stability index with benchmark threshold & flight risk flags
          </p>
        </div>
        <div className="flex items-center gap-3 text-3xs font-medium">
          <span className="flex items-center gap-1 text-[#FF6B00]">
            <span className="h-2 w-2 rounded-full bg-[#FF6B00]" /> Actual Retention
          </span>
          <span className="flex items-center gap-1 text-[var(--text-muted)]">
            <span className="h-0.5 w-3 bg-[var(--border-strong)]" /> Target (95%)
          </span>
        </div>
      </div>

      {/* SVG Chart Surface */}
      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible select-none">
          <defs>
            <linearGradient id="retentionGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Benchmark line */}
          <line
            x1={paddingX}
            y1={benchmarkY}
            x2={width - paddingX}
            y2={benchmarkY}
            stroke="rgba(255, 255, 255, 0.2)"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />

          {/* Shaded Area under curve */}
          <polygon points={areaPoints} fill="url(#retentionGradient)" />

          {/* Line curve */}
          <polyline
            points={points}
            fill="none"
            stroke="#FF6B00"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.rate);
            const isHovered = hoveredIndex === i;

            return (
              <g
                key={d.month}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {/* Vertical hover guide */}
                {isHovered && (
                  <line
                    x1={cx}
                    y1={paddingY}
                    x2={cx}
                    y2={height - paddingY}
                    stroke="rgba(255, 107, 0, 0.4)"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}

                {/* Point circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 4}
                  fill={isHovered ? '#FFA64D' : '#FF6B00'}
                  stroke="#080A0F"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />

                {/* X-axis labels */}
                <text
                  x={cx}
                  y={height - 6}
                  textAnchor="middle"
                  className="text-[10px] fill-[var(--text-muted)] font-mono"
                >
                  {d.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Dynamic Tooltip */}
        {hoveredIndex !== null && (
          <div
            className="absolute top-2 right-2 p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] border border-[#FF6B00]/40 shadow-popover text-left z-20 pointer-events-none animate-in fade-in-50 zoom-in-95"
          >
            <div className="flex items-center justify-between gap-3 text-xs font-bold text-white">
              <span>{data[hoveredIndex].month} 2026</span>
              <span className="font-mono text-[#FF6B00]">{data[hoveredIndex].rate}%</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-2xs text-[var(--text-secondary)]">
              <AlertTriangle className="h-3 w-3 text-amber-400" />
              <span>{data[hoveredIndex].atRiskCount} at-risk retention cases</span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-2xs text-[var(--text-muted)]">
        <span>Historical 6-Month Range: 95.4% — 97.8%</span>
        <span className="text-emerald-400 font-semibold flex items-center gap-1">
          <TrendingUp className="h-3.5 w-3.5" /> +2.6% above industry peer median
        </span>
      </div>
    </div>
  );
};

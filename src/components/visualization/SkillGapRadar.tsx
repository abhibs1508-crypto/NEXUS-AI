'use client';

import React from 'react';
import { cn } from '../../lib/utils';

export interface SkillDimension {
  name: string;
  currentScore: number; // 0 - 100
  targetScore: number;  // 0 - 100
}

export interface SkillGapRadarProps {
  skills?: SkillDimension[];
  className?: string;
}

export const SkillGapRadar: React.FC<SkillGapRadarProps> = ({
  skills: customSkills,
  className,
}) => {
  const defaultSkills: SkillDimension[] = [
    { name: 'Cloud Arch.', currentScore: 88, targetScore: 92 },
    { name: 'AI & Vector', currentScore: 64, targetScore: 90 },
    { name: 'Distributed Sys.', currentScore: 82, targetScore: 85 },
    { name: 'Data Gov.', currentScore: 78, targetScore: 80 },
    { name: 'Zero Trust Sec.', currentScore: 91, targetScore: 95 },
    { name: 'Agile Velocity', currentScore: 85, targetScore: 88 },
  ];

  const skills = customSkills || defaultSkills;
  const numAxes = skills.length;
  const size = 260;
  const center = size / 2;
  const radius = center - 38;

  // Compute point for a given axis index and score (0 - 100)
  const getPoint = (index: number, score: number) => {
    const angle = (Math.PI * 2 * index) / numAxes - Math.PI / 2;
    const r = (score / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // Generate polygon points strings
  const currentPoints = skills.map((s, i) => `${getPoint(i, s.currentScore).x},${getPoint(i, s.currentScore).y}`).join(' ');
  const targetPoints = skills.map((s, i) => `${getPoint(i, s.targetScore).x},${getPoint(i, s.targetScore).y}`).join(' ');

  // Grid levels (20%, 40%, 60%, 80%, 100%)
  const levels = [20, 40, 60, 80, 100];

  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md space-y-4 shadow-flat flex flex-col justify-between',
        className
      )}
    >
      <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Capability Index & Skill Gap Radar
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            Q4 Enterprise Architecture Target vs Current Mastery
          </p>
        </div>
        <div className="flex items-center gap-3 text-3xs font-medium">
          <span className="flex items-center gap-1 text-[#FF6B00]">
            <span className="h-2 w-2 rounded-full bg-[#FF6B00]" /> Current Mastery
          </span>
          <span className="flex items-center gap-1 text-cyan-400">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> Target
          </span>
        </div>
      </div>

      <div className="relative flex items-center justify-center py-2">
        <svg width={size} height={size} className="overflow-visible select-none">
          {/* Concentric Polygonal Grid Rings */}
          {levels.map((lvl) => {
            const ringPoints = Array.from({ length: numAxes })
              .map((_, i) => `${getPoint(i, lvl).x},${getPoint(i, lvl).y}`)
              .join(' ');

            return (
              <polygon
                key={lvl}
                points={ringPoints}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1"
              />
            );
          })}

          {/* Radial Axis Lines & Labels */}
          {skills.map((s, i) => {
            const axisEnd = getPoint(i, 100);
            const labelPos = getPoint(i, 122);

            return (
              <g key={s.name}>
                <line
                  x1={center}
                  y1={center}
                  x2={axisEnd.x}
                  y2={axisEnd.y}
                  stroke="rgba(255, 255, 255, 0.12)"
                  strokeWidth="1"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y + 3}
                  textAnchor="middle"
                  className="text-[10px] font-medium fill-[var(--text-secondary)]"
                >
                  {s.name}
                </text>
              </g>
            );
          })}

          {/* Target Benchmark Polygon */}
          <polygon
            points={targetPoints}
            fill="rgba(34, 211, 238, 0.12)"
            stroke="#22D3EE"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Current Capability Polygon */}
          <polygon
            points={currentPoints}
            fill="rgba(255, 107, 0, 0.22)"
            stroke="#FF6B00"
            strokeWidth="2.5"
          />

          {/* Points on Current Polygon */}
          {skills.map((s, i) => {
            const pt = getPoint(i, s.currentScore);
            return (
              <circle
                key={s.name}
                cx={pt.x}
                cy={pt.y}
                r={3.5}
                fill="#FF6B00"
                stroke="#080A0F"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>
      </div>

      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-2xs text-[var(--text-muted)]">
        <span>Widest Gap: AI & Vector Mastery (-26%)</span>
        <span className="text-[#FF6B00] font-semibold">24 enrolled in active LMS tracks</span>
      </div>
    </div>
  );
};

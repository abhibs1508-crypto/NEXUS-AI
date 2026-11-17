'use client';

import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DepartmentHeatmapRow {
  department: string;
  days: {
    day: string;
    rate: number; // percentage
    anomaly?: string;
  }[];
}

export interface AttendanceHeatmapProps {
  data?: DepartmentHeatmapRow[];
  className?: string;
}

export const AttendanceHeatmap: React.FC<AttendanceHeatmapProps> = ({
  data: customData,
  className,
}) => {
  const [hoveredCell, setHoveredCell] = useState<{ dept: string; day: string; rate: number; anomaly?: string } | null>(null);

  const defaultData: DepartmentHeatmapRow[] = [
    {
      department: 'Core Engineering',
      days: [
        { day: 'Mon', rate: 98.4 },
        { day: 'Tue', rate: 99.1 },
        { day: 'Wed', rate: 98.0 },
        { day: 'Thu', rate: 97.4 },
        { day: 'Fri', rate: 94.2, anomaly: 'Friday Remote Policy Surge' },
      ],
    },
    {
      department: 'Enterprise Sales',
      days: [
        { day: 'Mon', rate: 96.0 },
        { day: 'Tue', rate: 97.5 },
        { day: 'Wed', rate: 96.8 },
        { day: 'Thu', rate: 96.2 },
        { day: 'Fri', rate: 95.0 },
      ],
    },
    {
      department: 'Product & Design',
      days: [
        { day: 'Mon', rate: 97.2 },
        { day: 'Tue', rate: 98.6 },
        { day: 'Wed', rate: 99.0 },
        { day: 'Thu', rate: 98.2 },
        { day: 'Fri', rate: 96.5 },
      ],
    },
    {
      department: 'DevOps & SRE',
      days: [
        { day: 'Mon', rate: 100.0 },
        { day: 'Tue', rate: 100.0 },
        { day: 'Wed', rate: 98.5 },
        { day: 'Thu', rate: 89.2, anomaly: '3 Engineers on overlapping leave' },
        { day: 'Fri', rate: 91.0 },
      ],
    },
    {
      department: 'Customer Success',
      days: [
        { day: 'Mon', rate: 95.5 },
        { day: 'Tue', rate: 96.0 },
        { day: 'Wed', rate: 96.2 },
        { day: 'Thu', rate: 95.8 },
        { day: 'Fri', rate: 94.0 },
      ],
    },
  ];

  const data = customData || defaultData;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  const getHeatmapColor = (rate: number, hasAnomaly?: boolean) => {
    if (hasAnomaly) return 'bg-rose-500/30 text-rose-300 border-rose-500/50';
    if (rate >= 98.0) return 'bg-emerald-500/25 text-emerald-300 border-emerald-500/30';
    if (rate >= 95.0) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
    if (rate >= 92.0) return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
  };

  return (
    <div
      className={cn(
        'p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] backdrop-blur-md space-y-4 shadow-flat relative',
        className
      )}
    >
      <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Attendance Health & Shift Coverage Heatmap
          </h3>
          <p className="text-2xs text-[var(--text-secondary)]">
            Departmental density across weekly schedules with automated coverage gap alerts
          </p>
        </div>
        <div className="flex items-center gap-2 text-3xs font-medium">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="h-2 w-2 rounded bg-emerald-500/40" /> &gt;95% Target
          </span>
          <span className="flex items-center gap-1 text-rose-400">
            <span className="h-2 w-2 rounded bg-rose-500/40" /> Coverage Risk
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="py-2 px-3 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-44">
                Department
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  className="py-2 px-3 text-center text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/60">
            {data.map((row) => (
              <tr key={row.department} className="hover:bg-[var(--surface-card-hover)] transition-colors">
                <td className="py-2.5 px-3 text-xs font-semibold text-[var(--text-primary)] truncate">
                  {row.department}
                </td>
                {row.days.map((d) => {
                  const hasAnomaly = Boolean(d.anomaly);
                  const isHovered =
                    hoveredCell?.dept === row.department && hoveredCell?.day === d.day;

                  return (
                    <td
                      key={d.day}
                      onMouseEnter={() =>
                        setHoveredCell({
                          dept: row.department,
                          day: d.day,
                          rate: d.rate,
                          anomaly: d.anomaly,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      className="py-1 px-2 text-center"
                    >
                      <div
                        className={cn(
                          'py-1.5 px-2 rounded-[var(--radius-sm)] border text-2xs font-mono font-bold transition-all cursor-pointer select-none',
                          getHeatmapColor(d.rate, hasAnomaly),
                          isHovered && 'scale-105 shadow-md'
                        )}
                      >
                        {d.rate.toFixed(1)}%
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Interactive Tooltip Callout */}
      {hoveredCell && (
        <div className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] border border-[#FF6B00]/40 text-xs shadow-popover flex items-center justify-between">
          <div>
            <span className="font-bold text-[var(--text-primary)]">
              {hoveredCell.dept} — {hoveredCell.day}
            </span>
            <span className="ml-2 font-mono text-[#FF6B00] font-semibold">{hoveredCell.rate}% Present</span>
            {hoveredCell.anomaly && (
              <p className="mt-0.5 text-2xs text-rose-400 flex items-center gap-1 font-medium">
                <ShieldAlert className="h-3 w-3" /> {hoveredCell.anomaly}
              </p>
            )}
          </div>
          <span className="text-3xs text-[var(--text-muted)]">Live shift logs</span>
        </div>
      )}
    </div>
  );
};

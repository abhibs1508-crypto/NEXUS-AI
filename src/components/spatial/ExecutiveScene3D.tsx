'use client';

import React, { useState, useRef } from 'react';
import { Globe, Building2, ShieldCheck, Zap } from 'lucide-react';
import { NeuralMeshCanvas } from './NeuralMeshCanvas';
import { cn } from '../../lib/utils';

export interface SpatialHub {
  id: string;
  name: string;
  region: string;
  headcount: number;
  health: number; // percentage
  status: 'optimal' | 'elevated' | 'warning';
  coords: { x: number; y: number }; // relative % positioning
}

export interface ExecutiveScene3DProps {
  className?: string;
  onSelectHub?: (hub: SpatialHub) => void;
}

export const ExecutiveScene3D: React.FC<ExecutiveScene3DProps> = ({
  className,
  onSelectHub,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rotation, setRotation] = useState({ x: 6, y: -8 });
  const [selectedHubId, setSelectedHubId] = useState<string>('hub-sf');

  const hubs: SpatialHub[] = [
    { id: 'hub-sf', name: 'San Francisco HQ', region: 'Americas', headcount: 540, health: 99.2, status: 'optimal', coords: { x: 22, y: 38 } },
    { id: 'hub-lon', name: 'London Office', region: 'EMEA', headcount: 310, health: 98.6, status: 'optimal', coords: { x: 48, y: 32 } },
    { id: 'hub-bng', name: 'Bengaluru R&D', region: 'APAC', headcount: 220, health: 98.1, status: 'optimal', coords: { x: 68, y: 52 } },
    { id: 'hub-sg', name: 'Singapore Hub', region: 'APAC', headcount: 178, health: 97.4, status: 'optimal', coords: { x: 80, y: 58 } },
  ];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const rotX = -(y / rect.height) * 14;
    const rotY = (x / rect.width) * 18;
    setRotation({ x: rotX, y: rotY });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 6, y: -8 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-gradient-to-br from-[#0F131C] via-[#141A26] to-[#080A0F] p-6 shadow-overlay perspective-1000 select-none min-h-[300px] flex flex-col justify-between',
        className
      )}
    >
      {/* 60fps Neural Mesh Background Canvas */}
      <NeuralMeshCanvas />

      {/* Atmospheric Radial Gradients */}
      <div className="pointer-events-none absolute -top-16 -right-16 h-72 w-72 rounded-full bg-[#FF6B00]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

      {/* Header Info */}
      <div className="relative z-10 flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]/70">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/30 shadow-glow">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              3D Multi-Hub Spatial Command Layer
            </h3>
            <p className="text-3xs text-[var(--text-secondary)]">Interactive global node synchronization & live health matrix</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-3xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <Zap className="h-3 w-3" /> 4 Hubs Active
        </div>
      </div>

      {/* 3D Isometric Plane */}
      <div
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.15s ease-out',
        }}
        className="relative my-6 h-40 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-panel)]/60 backdrop-blur-md shadow-2xl"
      >
        {/* Spatial Connection Filaments between hubs */}
        <svg className="absolute inset-0 h-full w-full pointer-events-none">
          <line x1="22%" y1="38%" x2="48%" y2="32%" stroke="rgba(255, 107, 0, 0.4)" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="48%" y1="32%" x2="68%" y2="52%" stroke="rgba(255, 107, 0, 0.4)" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="68%" y1="52%" x2="80%" y2="58%" stroke="rgba(255, 107, 0, 0.4)" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>

        {/* Hub Node Beacons */}
        {hubs.map((hub) => {
          const isSelected = selectedHubId === hub.id;

          return (
            <div
              key={hub.id}
              onClick={() => {
                setSelectedHubId(hub.id);
                onSelectHub?.(hub);
              }}
              style={{
                left: `${hub.coords.x}%`,
                top: `${hub.coords.y}%`,
                transform: 'translate(-50%, -50%) translateZ(24px)',
              }}
              className="absolute z-20 cursor-pointer group"
            >
              {/* Pulsing Beacon Ring */}
              <div className="relative flex items-center justify-center">
                <span className={cn('animate-ping absolute h-6 w-6 rounded-full opacity-75', isSelected ? 'bg-[#FF6B00]' : 'bg-cyan-400')} />
                <span className={cn('relative flex h-3.5 w-3.5 rounded-full border-2 border-white shadow-md', isSelected ? 'bg-[#FF6B00]' : 'bg-cyan-400')} />
              </div>

              {/* Node Tooltip Label */}
              <div
                className={cn(
                  'mt-1.5 whitespace-nowrap px-2 py-0.5 rounded text-3xs font-semibold backdrop-blur-md transition-all shadow-md',
                  isSelected
                    ? 'bg-[#FF6B00] text-white shadow-glow'
                    : 'bg-[var(--surface-elevated)]/90 text-[var(--text-secondary)] border border-[var(--border-subtle)] group-hover:text-white group-hover:border-[#FF6B00]/40'
                )}
              >
                {hub.name} ({hub.headcount})
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Hub Metrics Bar */}
      {(() => {
        const activeHub = hubs.find((h) => h.id === selectedHubId) || hubs[0];
        return (
          <div className="relative z-10 p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-card)]/90 border border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#FF6B00]" />
              <span className="font-bold text-white">{activeHub.name}</span>
              <span className="text-3xs text-[var(--text-muted)] font-mono">&bull; {activeHub.region}</span>
            </div>
            <div className="flex items-center gap-4 text-2xs font-mono">
              <span className="text-[var(--text-primary)] font-bold">{activeHub.headcount} FTE</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> {activeHub.health}% Stability
              </span>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

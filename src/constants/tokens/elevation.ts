/**
 * NEXUS AI Enterprise Design System — Elevation Tokens
 */

export const elevation = {
  none: 'none',
  flat: '0 0 0 1px var(--border-subtle)',
  raised: '0 1px 2px 0 rgba(0, 0, 0, 0.45), 0 0 0 1px var(--border-subtle)',
  overlay: '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border-strong)',
  popover: '0 10px 15px -3px rgba(0, 0, 0, 0.6), 0 4px 6px -4px rgba(0, 0, 0, 0.6), 0 0 0 1px var(--border-strong)',
  modal: '0 25px 50px -12px rgba(0, 0, 0, 0.75), 0 0 0 1px var(--border-strong)',
  accentGlow: '0 0 20px -3px rgba(255, 107, 0, 0.35)',
} as const;

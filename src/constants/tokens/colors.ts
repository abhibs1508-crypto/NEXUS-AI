/**
 * NEXUS AI Enterprise Design System — Color Tokens
 * Theme: Enterprise Control Center
 * Visuals: Professional, Intelligent, Operational, Executive
 */

export const palette = {
  black: {
    pure: '#000000',
    rich: '#0A0A0A',
    surface: '#121212',
    elevated: '#18181B',
    hover: '#222226',
  },
  charcoal: {
    950: '#0C0A09',
    900: '#171717',
    850: '#1F1F1F',
    800: '#262626',
    700: '#333333',
    600: '#525252',
    500: '#737373',
    400: '#A3A3A3',
    300: '#D4D4D4',
    200: '#E5E5E5',
    100: '#F5F5F5',
    50: '#FAFAFA',
  },
  orange: {
    primary: '#FF6B00',
    hover: '#EA580C',
    active: '#C2410C',
    subtle: 'rgba(255, 107, 0, 0.12)',
    glow: 'rgba(255, 107, 0, 0.35)',
    border: 'rgba(255, 107, 0, 0.40)',
    light: '#FFF7ED',
  },
  success: {
    DEFAULT: '#10B981',
    surface: 'rgba(16, 185, 129, 0.12)',
    border: '#059669',
    text: '#34D399',
    light: '#ECFDF5',
  },
  warning: {
    DEFAULT: '#F59E0B',
    surface: 'rgba(245, 158, 11, 0.12)',
    border: '#D97706',
    text: '#FBBF24',
    light: '#FFFBEB',
  },
  danger: {
    DEFAULT: '#EF4444',
    surface: 'rgba(239, 68, 68, 0.12)',
    border: '#DC2626',
    text: '#F87171',
    light: '#FEF2F2',
  },
  info: {
    DEFAULT: '#3B82F6',
    surface: 'rgba(59, 130, 246, 0.12)',
    border: '#2563EB',
    text: '#60A5FA',
    light: '#EFF6FF',
  },
} as const;

export const semanticColors = {
  dark: {
    canvas: palette.black.rich,
    panel: palette.black.surface,
    card: palette.black.elevated,
    cardHover: palette.black.hover,
    borderSubtle: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.18)',
    borderAccent: palette.orange.primary,
    textPrimary: palette.charcoal[100],
    textSecondary: palette.charcoal[400],
    textMuted: palette.charcoal[500],
    accent: palette.orange.primary,
    accentHover: palette.orange.hover,
    accentSubtle: palette.orange.subtle,
    accentGlow: palette.orange.glow,
  },
  light: {
    canvas: '#F8FAFC',
    panel: '#FFFFFF',
    card: '#FFFFFF',
    cardHover: '#F1F5F9',
    borderSubtle: 'rgba(0, 0, 0, 0.08)',
    borderStrong: 'rgba(0, 0, 0, 0.18)',
    borderAccent: palette.orange.primary,
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    accent: palette.orange.primary,
    accentHover: palette.orange.hover,
    accentSubtle: 'rgba(255, 107, 0, 0.08)',
    accentGlow: 'rgba(255, 107, 0, 0.20)',
  },
} as const;

/**
 * NEXUS AI Enterprise Design System — Typography Tokens
 */

export const typography = {
  fontFamily: {
    sans: 'var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)',
    mono: 'var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace)',
  },
  fontSize: {
    '2xs': ['0.6875rem', { lineHeight: '0.875rem', letterSpacing: '0.04em' }], // 11px
    xs: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.02em' }],          // 12px
    sm: ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.01em' }],      // 14px
    base: ['1rem', { lineHeight: '1.5rem', letterSpacing: '0em' }],            // 16px
    lg: ['1.125rem', { lineHeight: '1.75rem', letterSpacing: '-0.01em' }],     // 18px
    xl: ['1.25rem', { lineHeight: '1.75rem', letterSpacing: '-0.01em' }],      // 20px
    '2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.02em' }],       // 24px
    '3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.02em' }],   // 30px
    '4xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '-0.03em' }],     // 36px
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

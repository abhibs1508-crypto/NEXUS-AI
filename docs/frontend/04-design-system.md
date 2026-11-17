# NEXUS AI — Enterprise Design System Specification

**Document Version:** `1.0.0`  
**Classification:** Enterprise Design System & Token Architecture  
**Visual Theme:** Enterprise Control Center  
**Style Attributes:** Professional, Intelligent, Operational, Executive, Modern SaaS  
**Primary Accent:** High-Contrast Dynamic Orange (`#FF6B00` / `#F97316`)  
**Core Palette:** True Black (`#0A0A0A`), Deep Charcoal (`#171717`), Pure Neutral Grays  
**Status:** Certified Production Foundation  

---

## 1. Visual Direction: "Enterprise Control Center"

NEXUS AI is engineered to evoke the precision, density, and command-level responsiveness of high-end aerospace and financial control consoles. Every element prioritizes data clarity, visual hierarchy, minimal cognitive fatigue during 10-hour workdays, and instant differentiation of critical system events.

### Brand DNA
- **Professional:** Clean geometric typography, micro-borders, razor-sharp alignment grids.
- **Intelligent:** Context-aware data representations, ambient telemetry indicators, inline AI assistance badges.
- **Operational:** High information density, dense data grids, keyboard-first navigability, sub-100ms visual state changes.
- **Executive:** Restrained contrast, deliberate accent usage, elegant elevation surfaces, dark-first luxury aesthetic with full light-mode parity.

---

## 2. Token Architecture & Theme Variables

All design tokens are defined in TypeScript source files (`src/constants/tokens/*`) and projected into CSS Custom Properties. Hardcoded hex codes, arbitrary margins, and magic numbers are strictly forbidden in UI components.

```
+-----------------------------------------------------------------------------------------+
|                                TOKEN LAYER ARCHITECTURE                                 |
+-----------------------------------------------------------------------------------------+
| Tier 1: Primitive Tokens  | Raw values: Palette (black, charcoal, orange, emerald, etc.)|
| Tier 2: Semantic Tokens   | Meaning: `surface.primary`, `border.subtle`, `accent.hover` |
| Tier 3: Component Tokens  | Context: `btn.primary.bg`, `card.elevation`, `input.focus`  |
+-----------------------------------------------------------------------------------------+
```

---

## 3. Color Tokens & Theme System

### 3.1 Color Palette Definition

```typescript
// Primitive Color Swatches
export const palette = {
  black: {
    pure: '#000000',
    rich: '#0A0A0A',
    surface: '#121212',
    elevated: '#18181B',
  },
  charcoal: {
    900: '#1C1917',
    800: '#262626',
    700: '#333333',
    600: '#525252',
    500: '#737373',
    400: '#A3A3A3',
    300: '#D4D4D4',
    200: '#E5E5E5',
    100: '#F5F5F5',
    50:  '#FAFAFA',
  },
  orange: {
    primary: '#FF6B00',
    hover:   '#EA580C',
    active:  '#C2410C',
    subtle:  'rgba(255, 107, 0, 0.12)',
    glow:    'rgba(255, 107, 0, 0.35)',
    border:  'rgba(255, 107, 0, 0.40)',
  },
  success: {
    DEFAULT: '#10B981',
    surface: 'rgba(16, 185, 129, 0.12)',
    border:  '#059669',
    text:    '#34D399',
  },
  warning: {
    DEFAULT: '#F59E0B',
    surface: 'rgba(245, 158, 11, 0.12)',
    border:  '#D97706',
    text:    '#FBBF24',
  },
  danger: {
    DEFAULT: '#EF4444',
    surface: 'rgba(239, 68, 68, 0.12)',
    border:  '#DC2626',
    text:    '#F87171',
  },
  info: {
    DEFAULT: '#3B82F6',
    surface: 'rgba(59, 130, 246, 0.12)',
    border:  '#2563EB',
    text:    '#60A5FA',
  },
};
```

### 3.2 Semantic Theme Mapping (Dark vs Light)

| Semantic Token | Dark Theme (Default) | Light Theme | Usage / Context |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` | `#0A0A0A` (Deep Black) | `#F8FAFC` (Cool Off-White) | Root body background |
| `--surface-panel` | `#121212` (Rich Charcoal) | `#FFFFFF` (Pure White) | Sidebar, Header, Modals |
| `--surface-card` | `#18181B` (Zinc-900) | `#FFFFFF` (Elevated Card) | Metric cards, Data widgets |
| `--surface-card-hover` | `#222226` | `#F1F5F9` | Hovered list items & cards |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)`| `rgba(0, 0, 0, 0.08)` | Dividers, card outlines |
| `--border-strong` | `rgba(255, 255, 255, 0.18)`| `rgba(0, 0, 0, 0.18)` | Table borders, active states |
| `--border-accent` | `#FF6B00` (Control Orange)| `#FF6B00` (Control Orange)| Focus rings, active tabs |
| `--text-primary` | `#F5F5F5` (High Contrast) | `#0F172A` (Slate 900) | Headings, primary labels |
| `--text-secondary` | `#A3A3A3` (Charcoal 400) | `#64748B` (Slate 500) | Secondary metadata, labels |
| `--text-muted` | `#737373` (Charcoal 500) | `#94A3B8` (Slate 400) | Timestamps, placeholders |
| `--accent-primary` | `#FF6B00` | `#FF6B00` | Key CTAs, active highlights |
| `--accent-hover` | `#EA580C` | `#EA580C` | Button hover |
| `--accent-subtle` | `rgba(255, 107, 0, 0.14)`| `rgba(255, 107, 0, 0.10)`| Badges, selected rows |

---

## 4. Typography Scale

NEXUS AI utilizes **Inter** (or **Geist Sans**) for application UI and **JetBrains Mono** for serial identifiers (`EMP-0042`, `DOC-2026-99`, `REQ-012`).

```typescript
export const typography = {
  fontFamily: {
    sans: 'var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)',
    mono: 'var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace)',
  },
  fontSize: {
    '2xs': ['0.6875rem', { lineHeight: '0.875rem', letterSpacing: '0.04em' }], // 11px - Micro Badges
    xs:    ['0.75rem',   { lineHeight: '1rem',      letterSpacing: '0.02em' }], // 12px - Metadata/Captions
    sm:    ['0.875rem',  { lineHeight: '1.25rem',   letterSpacing: '0.01em' }], // 14px - Body Text / Tables
    base:  ['1rem',      { lineHeight: '1.5rem',    letterSpacing: '0em'    }], // 16px - Form Inputs / Standard
    lg:    ['1.125rem',  { lineHeight: '1.75rem',   letterSpacing: '-0.01em'}], // 18px - Sub-section headers
    xl:    ['1.25rem',   { lineHeight: '1.75rem',   letterSpacing: '-0.01em'}], // 20px - Card Titles
    '2xl': ['1.5rem',    { lineHeight: '2rem',      letterSpacing: '-0.02em'}], // 24px - Section Titles
    '3xl': ['1.875rem',  { lineHeight: '2.25rem',   letterSpacing: '-0.02em'}], // 30px - Page Titles
    '4xl': ['2.25rem',   { lineHeight: '2.5rem',    letterSpacing: '-0.03em'}], // 36px - Metric Numbers
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};
```

---

## 5. Spacing & Density Scale

Adheres to a strict **4px modular grid** for consistent rhythm across complex operational dashboards.

```typescript
export const spacing = {
  0: '0px',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
  24: '96px',
};
```

---

## 6. Elevation & Depth System

In an enterprise control center, elevation is communicated through subtle ambient borders combined with precise, restrained drop shadows rather than heavy diffuse blurs.

```typescript
export const elevation = {
  none: 'none',
  flat: '0 0 0 1px var(--border-subtle)',
  raised: '0 1px 2px 0 rgba(0, 0, 0, 0.45), 0 0 0 1px var(--border-subtle)',
  overlay: '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border-strong)',
  popover: '0 10px 15px -3px rgba(0, 0, 0, 0.6), 0 4px 6px -4px rgba(0, 0, 0, 0.6), 0 0 0 1px var(--border-strong)',
  modal: '0 25px 50px -12px rgba(0, 0, 0, 0.75), 0 0 0 1px var(--border-strong)',
  accentGlow: '0 0 20px -3px rgba(255, 107, 0, 0.35)',
};
```

---

## 7. Border Radius System

Engineered with conservative radii to preserve an architectural, professional feel.

```typescript
export const radius = {
  none: '0px',
  xs: '2px',    // Micro badges, tiny tags
  sm: '4px',    // Buttons, inputs, chips
  md: '6px',    // Cards, popovers, dropdown menus
  lg: '8px',    // Modals, large panels
  xl: '12px',   // Outer dashboard containers
  full: '9999px',// Status pills, avatars
};
```

---

## 8. Motion & Transition System

Every transition respects the operational nature of the system: fast, purposeful, and sub-200ms. Respects `prefers-reduced-motion` at all times.

```typescript
export const motion = {
  duration: {
    instant: '75ms',
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
  },
  easing: {
    standard: 'cubic-bezier(0.16, 1, 0.3, 1)', // Smooth deceleration
    enter:    'cubic-bezier(0, 0, 0.2, 1)',
    exit:     'cubic-bezier(0.4, 0, 1, 1)',
  },
};
```

---

## 9. Iconography Standard

- **Icon Set:** `lucide-react` (consistent 2px stroke, geometric neutrality).
- **Standard Sizing:**
  - Micro: `12px` (Inline indicator)
  - Small: `16px` (Buttons, table action icons)
  - Medium: `20px` (Sidebar navigation items)
  - Large: `24px` (Empty state banners, modal icons)

---

## 10. Accessibility & Component Rules (WCAG 2.2 AA)

1. **Color Contrast:** All body text meets minimum $4.5:1$ contrast against surface backgrounds ($3:1$ for large headings $\ge 18\text{pt}$).
2. **Focus Rings:** Visible, high-contrast orange ring (`2px solid #FF6B00` with `2px offset`) for all keyboard-focused interactive controls.
3. **No Information by Color Alone:** Every status badge pairs color with an explicit textual label or icon (e.g., Green checkmark + "Present", Red triangle + "High Flight Risk").
4. **Keyboard Traps Prohibited:** Modals, drawers, and popovers maintain strict focus loops and close with `Escape`.

/**
 * Design Tokens for Dhrudhi Labs
 * Aurora Teal & Ember - Enterprise Brand System
 * 
 * This file defines the complete design system tokens including:
 * - Color palette (Aurora Teal & Ember Orange)
 * - Typography scales
 * - Spacing system
 * - Motion/Animation values
 * - Accessibility-compliant contrasts
 */

// ========================
// COLOR PALETTE
// ========================

export const colors = {
  // Aurora Teal Spectrum
  aurora: {
    50: '#F0FDFC',   // Soft Ice
    100: '#CCFBF1',  // Gentle Mist
    200: '#99F6E4',  // Light Cascade
    300: '#5EEAD4',  // Flowing Stream
    400: '#2DD4BF',  // Active Current
    500: '#14B8A6',  // Aurora Core (Primary)
    600: '#0D9488',  // Deep Current
    700: '#0F766E',  // Ocean Depth
    800: '#115E59',  // Midnight Depth
    900: '#134E4A',  // Deep Abyss
    950: '#042F2E',  // Absolute Deep
  },

  // Ember Orange Spectrum
  ember: {
    50: '#FFF7ED',   // Soft Glow
    100: '#FFEDD5',  // Warm Light
    200: '#FED7AA',  // Gentle Flame
    300: '#FDBA74',  // Dancing Fire
    400: '#FB923C',  // Active Ember
    500: '#F97316',  // Ember Core (Accent)
    600: '#EA580C',  // Burning Coal
    700: '#C2410C',  // Deep Fire
    800: '#9A3412',  // Molten Core
    900: '#7C2D12',  // Ancient Fire
    950: '#431407',  // Charred Deep
  },

  // Neutral System (Enhanced)
  neutral: {
    0: '#FFFFFF',    // Pure White
    50: '#FAFAFA',   // Soft Paper
    100: '#F4F4F5',  // Light Background
    200: '#E4E4E7',  // Subtle Border
    300: '#D4D4D8',  // Gentle Divide
    400: '#A1A1AA',  // Placeholder Text
    500: '#71717A',  // Helper Text
    600: '#52525B',  // Secondary Text
    700: '#3F3F46',  // Primary Text
    800: '#27272A',  // Strong Text
    900: '#18181B',  // Deepest Dark
    950: '#09090B',  // Absolute Black
  },

  // Status Colors
  status: {
    success: {
      light: '#D1FAE5',
      DEFAULT: '#10B981',
      dark: '#047857',
    },
    warning: {
      light: '#FEF3C7',
      DEFAULT: '#F59E0B',
      dark: '#B45309',
    },
    error: {
      light: '#FEE2E2',
      DEFAULT: '#EF4444',
      dark: '#B91C1C',
    },
    info: {
      light: '#DBEAFE',
      DEFAULT: '#3B82F6',
      dark: '#1E40AF',
    },
  },

  // Semantic Color Mapping
  brand: {
    primary: '#14B8A6',      // Aurora 500
    accent: '#F97316',       // Ember 500
    background: '#FAFAFA',   // Neutral 50
    surface: '#FFFFFF',      // Neutral 0
    text: '#18181B',         // Neutral 900
    textMuted: '#71717A',    // Neutral 500
    border: '#E4E4E7',       // Neutral 200
    ring: '#14B8A6',         // Aurora 500 (focus rings)
  },

  // High-Contrast Backgrounds
  backgrounds: {
    aurora: {
      light: 'linear-gradient(135deg, #F0FDFC 0%, #CCFBF1 100%)',
      medium: 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)',
      dark: 'linear-gradient(135deg, #042F2E 0%, #134E4A 100%)',
      hero: 'linear-gradient(135deg, #042F2E 0%, #115E59 50%, #0D9488 100%)',
    },
    ember: {
      light: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
      medium: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
      dark: 'linear-gradient(135deg, #431407 0%, #7C2D12 100%)',
    },
    contrast: {
      primary: '#042F2E',   // Deep Aurora for text contrast
      secondary: '#FAFAFA', // Light neutral for backgrounds
    },
  },
} as const;

// ========================
// TYPOGRAPHY SYSTEM
// ========================

export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'Consolas', 'monospace'],
  },
  
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],
    sm: ['0.875rem', { lineHeight: '1.25rem' }],
    base: ['1rem', { lineHeight: '1.5rem' }],
    lg: ['1.125rem', { lineHeight: '1.75rem' }],
    xl: ['1.25rem', { lineHeight: '1.75rem' }],
    '2xl': ['1.5rem', { lineHeight: '2rem' }],
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
    '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
    '5xl': ['3rem', { lineHeight: '1' }],
    '6xl': ['3.75rem', { lineHeight: '1' }],
    '7xl': ['4.5rem', { lineHeight: '1' }],
    '8xl': ['6rem', { lineHeight: '1' }],
    '9xl': ['8rem', { lineHeight: '1' }],
  },

  fontWeight: {
    thin: '100',
    extralight: '200',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },
} as const;

// ========================
// SPACING & LAYOUT
// ========================

export const spacing = {
  px: '1px',
  0: '0',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
  36: '9rem',       // 144px
  40: '10rem',      // 160px
  44: '11rem',      // 176px
  48: '12rem',      // 192px
  52: '13rem',      // 208px
  56: '14rem',      // 224px
  60: '15rem',      // 240px
  64: '16rem',      // 256px
  72: '18rem',      // 288px
  80: '20rem',      // 320px
  96: '24rem',      // 384px
} as const;

// ========================
// MOTION SYSTEM
// ========================

export const motion = {
  // Duration values (in seconds)
  duration: {
    instant: '0',
    fast: '0.15s',
    base: '0.25s',
    medium: '0.35s',
    slow: '0.5s',
    slower: '0.75s',
    slowest: '1s',
  },

  // Cubic-bezier easing functions
  easing: {
    linear: 'cubic-bezier(0, 0, 1, 1)',
    ease: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
    easeIn: 'cubic-bezier(0.42, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.58, 1)',
    easeInOut: 'cubic-bezier(0.42, 0, 0.58, 1)',
    
    // Custom brand easings
    aurora: 'cubic-bezier(0.16, 1, 0.3, 1)',       // Smooth flow
    ember: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', // Bouncy energy
    enterprise: 'cubic-bezier(0.4, 0, 0.2, 1)',    // Professional
  },

  // Scale values
  scale: {
    0: '0',
    50: '0.5',
    75: '0.75',
    90: '0.9',
    95: '0.95',
    100: '1',
    105: '1.05',
    110: '1.1',
    125: '1.25',
    150: '1.5',
  },
} as const;

// ========================
// SHADOWS & EFFECTS
// ========================

export const shadows = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  DEFAULT: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  
  // Brand-specific glows
  aurora: '0 0 20px rgba(20, 184, 166, 0.3)',
  ember: '0 0 20px rgba(249, 115, 22, 0.3)',
  brand: '0 4px 14px 0 rgba(20, 184, 166, 0.15)',
} as const;

// ========================
// BORDER RADIUS
// ========================

export const borderRadius = {
  none: '0',
  sm: '0.125rem',    // 2px
  DEFAULT: '0.25rem', // 4px
  md: '0.375rem',    // 6px
  lg: '0.5rem',      // 8px
  xl: '0.75rem',     // 12px
  '2xl': '1rem',     // 16px
  '3xl': '1.5rem',   // 24px
  full: '9999px',
} as const;

// ========================
// ACCESSIBILITY VALUES
// ========================

export const accessibility = {
  // WCAG AA compliant contrast ratios
  contrast: {
    minNormal: 4.5,   // AA normal text
    minLarge: 3,      // AA large text (18pt+)
    minGraphics: 3,   // AA graphics/UI
    enhanced: 7,      // AAA normal text
  },

  // Focus ring specifications
  focusRing: {
    width: '2px',
    color: colors.aurora[500],
    offset: '2px',
    style: 'solid',
  },

  // Animation preferences
  reducedMotion: {
    duration: '0.01ms !important',
    delay: '0ms !important',
  },
} as const;

// ========================
// BREAKPOINTS
// ========================

export const breakpoints = {
  xs: '475px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// ========================
// Z-INDEX SCALE
// ========================

export const zIndex = {
  auto: 'auto',
  0: '0',
  10: '10',
  20: '20',
  30: '30',
  40: '40',
  50: '50',
  dropdown: '1000',
  sticky: '1020',
  fixed: '1030',
  modalBackdrop: '1040',
  modal: '1050',
  popover: '1060',
  tooltip: '1070',
  toast: '1080',
} as const;

// ========================
// UTILITY FUNCTIONS
// ========================

/**
 * Convert hex color to rgba with alpha
 */
export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Get responsive font size with line height
 */
export function responsiveText(base: keyof typeof typography.fontSize, lg?: keyof typeof typography.fontSize) {
  const baseSize = typography.fontSize[base];
  const lgSize = lg ? typography.fontSize[lg] : baseSize;
  
  return {
    fontSize: baseSize[0],
    lineHeight: baseSize[1].lineHeight,
    '@media (min-width: 1024px)': {
      fontSize: lgSize[0],
      lineHeight: lgSize[1].lineHeight,
    },
  };
}

/**
 * Create consistent spacing scale
 */
export function space(...values: Array<keyof typeof spacing>): string {
  return values.map(v => spacing[v]).join(' ');
}

export default {
  colors,
  typography,
  spacing,
  motion,
  shadows,
  borderRadius,
  accessibility,
  breakpoints,
  zIndex,
  hexToRgba,
  responsiveText,
  space,
};
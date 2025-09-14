/**
 * Enterprise Motion System
 * Consistent animations with accessibility support
 */

import { Variants } from 'framer-motion';

// Motion Constants
export const durations = {
  fast: 0.25,    // 250ms - micro interactions
  base: 0.45,    // 450ms - standard transitions
  slow: 0.9,     // 900ms - complex animations
} as const;

export const easings = {
  out: [0.16, 1, 0.3, 1],        // Ease out cubic - standard
  spring: [0.175, 0.885, 0.32, 1.275], // Spring easing
  bounce: [0.68, -0.55, 0.265, 1.55],   // Bounce effect
} as const;

// Core Animation Variants
export const fadeUp: Variants = {
  initial: { 
    opacity: 0, 
    y: 24 
  },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: durations.base,
      ease: easings.out,
    },
  },
};

export const fadeInLeft: Variants = {
  initial: { 
    opacity: 0, 
    x: -24 
  },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: durations.base,
      ease: easings.out,
    },
  },
};

export const fadeInRight: Variants = {
  initial: { 
    opacity: 0, 
    x: 24 
  },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: durations.base,
      ease: easings.out,
    },
  },
};

export const scaleIn: Variants = {
  initial: { 
    opacity: 0, 
    scale: 0.9 
  },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: {
      duration: durations.base,
      ease: easings.spring,
    },
  },
};

export const slideUp: Variants = {
  initial: { 
    opacity: 0, 
    y: 60 
  },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: durations.slow,
      ease: easings.out,
    },
  },
};

// Container Animations
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const staggerFast: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
};

// Interactive Animations
export const buttonPulse: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.05,
    transition: {
      duration: durations.fast,
      ease: easings.out,
    },
  },
  tap: { 
    scale: 0.95,
    transition: {
      duration: durations.fast,
      ease: easings.out,
    },
  },
};

export const cardTilt: Variants = {
  initial: { 
    rotateX: 0, 
    rotateY: 0,
    scale: 1,
  },
  hover: { 
    rotateX: -5, 
    rotateY: 5,
    scale: 1.02,
    transition: {
      duration: durations.base,
      ease: easings.spring,
    },
  },
};

export const glowPulse: Variants = {
  initial: { 
    boxShadow: '0 0 20px rgba(15, 177, 163, 0.3)' 
  },
  animate: { 
    boxShadow: [
      '0 0 20px rgba(15, 177, 163, 0.3)',
      '0 0 40px rgba(15, 177, 163, 0.6), 0 0 60px rgba(255, 140, 66, 0.4)',
      '0 0 20px rgba(15, 177, 163, 0.3)'
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Counter/Number Animations
export const counterUp: Variants = {
  initial: { 
    opacity: 0, 
    y: 20, 
    scale: 0.8 
  },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      duration: durations.slow,
      ease: easings.spring,
    },
  },
};

// Page Transition Variants
export const pageTransition: Variants = {
  initial: { 
    opacity: 0, 
    y: 20 
  },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: durations.base,
      ease: easings.out,
    },
  },
  exit: { 
    opacity: 0, 
    y: -20,
    transition: {
      duration: durations.fast,
      ease: easings.out,
    },
  },
};

// Accessibility Helper
export const getReducedMotionVariant = (variant: Variants): Variants => {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
    };
  }
  return variant;
};

// Custom Hooks for Motion
export const useReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};
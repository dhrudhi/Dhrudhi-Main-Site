import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";
import { colors as designTokens, motion, shadows, borderRadius } from './src/lib/design-tokens';

// Extract design token values for Tailwind
const auroraColors = designTokens.aurora;
const emberColors = designTokens.ember;
const neutralColors = designTokens.neutral;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        
        // Primary Aurora Teal Palette
        primary: auroraColors,
        
        // Accent Ember Orange Palette  
        accent: emberColors,
        
        // Aurora & Ember Named Palettes
        aurora: auroraColors,
        ember: emberColors,
        
        // Enhanced Neutral System
        neutral: neutralColors,
        
        // Brand Semantic Colors (Enhanced)
        'brand': {
          primary: auroraColors[500],
          accent: emberColors[500],
          deep: auroraColors[950],
          soft: auroraColors[50],
          midnight: auroraColors[800],
          surface: neutralColors[0],
          background: neutralColors[50],
          text: neutralColors[900],
          'text-muted': neutralColors[500],
          border: neutralColors[200],
          ring: auroraColors[500],
        },
        
        // Status Colors (Design Token Compliant)
        status: designTokens.status,
        success: designTokens.status.success.DEFAULT,
        warning: designTokens.status.warning.DEFAULT,
        error: designTokens.status.error.DEFAULT,
        info: designTokens.status.info.DEFAULT,
      },
      // Animation durations (From Design Tokens)
      transitionDuration: {
        'instant': '0ms',
        'fast': '150ms',
        'base': '250ms', 
        'medium': '350ms',
        'slow': '500ms',
        'slower': '750ms',
        'slowest': '1000ms',
      },
      
      // Animation timing functions (From Design Tokens)
      transitionTimingFunction: {
        'aurora': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'ember': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'enterprise': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 3s infinite',
        'gradient': 'gradient 15s ease infinite',
        'typewriter': 'typewriter 2s steps(20) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'aurora-glow': 'auroraGlow 3s ease-in-out infinite alternate',
        'ember-pulse': 'emberPulse 2s ease-in-out infinite',
        'tilt': 'tilt 10s infinite linear',
        'slide-up': 'slideUp 0.8s ease-out',
        'fade-in': 'fadeIn 1s ease-out',
        'scale-in': 'scaleIn 0.5s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        typewriter: {
          '0%': { width: '0' },
          '50%': { width: '100%' },
          '100%': { width: '0' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px #3b82f6, 0 0 10px #3b82f6, 0 0 15px #3b82f6' },
          '100%': { boxShadow: '0 0 10px #3b82f6, 0 0 20px #3b82f6, 0 0 30px #3b82f6' },
        },
        auroraGlow: {
          '0%': { boxShadow: `0 0 5px ${auroraColors[500]}, 0 0 10px ${auroraColors[500]}, 0 0 15px ${auroraColors[500]}` },
          '100%': { boxShadow: `0 0 10px ${auroraColors[500]}, 0 0 20px ${auroraColors[500]}, 0 0 30px ${auroraColors[500]}` },
        },
        emberPulse: {
          '0%, 100%': { 
            boxShadow: `0 0 5px ${emberColors[500]}, 0 0 10px ${emberColors[500]}`,
            transform: 'scale(1)'
          },
          '50%': { 
            boxShadow: `0 0 15px ${emberColors[500]}, 0 0 25px ${emberColors[500]}`,
            transform: 'scale(1.02)'
          },
        },
        tilt: {
          '0%, 50%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(1deg)' },
          '75%': { transform: 'rotate(-1deg)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.8)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        
        // Aurora gradient backgrounds (From Design Tokens)
        'aurora-hero': designTokens.backgrounds.aurora.hero,
        'aurora-light': designTokens.backgrounds.aurora.light,
        'aurora-medium': designTokens.backgrounds.aurora.medium,
        'aurora-dark': designTokens.backgrounds.aurora.dark,
        'aurora-contrast': `linear-gradient(135deg, ${auroraColors[950]} 0%, ${auroraColors[900]} 100%)`,
        'aurora-subtle': `linear-gradient(135deg, ${auroraColors[50]} 0%, ${auroraColors[100]} 100%)`,
        
        // Ember gradient backgrounds (From Design Tokens)
        'ember-light': designTokens.backgrounds.ember.light,
        'ember-medium': designTokens.backgrounds.ember.medium, 
        'ember-dark': designTokens.backgrounds.ember.dark,
        'ember-glow': `linear-gradient(135deg, ${emberColors[500]} 0%, ${emberColors[600]} 100%)`,
        
        // Brand-specific glows
        'teal-glow': `radial-gradient(circle, ${auroraColors[500]} 0%, ${auroraColors[600]} 100%)`,
        'gradient-mesh': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      
      // Custom shadows (From Design Tokens)
      boxShadow: {
        ...shadows,
        'aurora-glow': shadows.aurora,
        'ember-glow': shadows.ember,
        'brand-glow': shadows.brand,
      },
      
      // Border radius (From Design Tokens)
      borderRadius: {
        ...borderRadius,
      },
      
      // Z-index scale (From Design Tokens)
      zIndex: {
        '0': '0',
        '10': '10',
        '20': '20',
        '30': '30',
        '40': '40',
        '50': '50',
        'dropdown': '1000',
        'sticky': '1020',
        'fixed': '1030',
        'modal-backdrop': '1040',
        'modal': '1050',
        'popover': '1060',
        'tooltip': '1070',
        'toast': '1080',
      },
      
      // Scale utilities (From Design Tokens)
      scale: {
        '0': '0',
        '50': '0.5',
        '75': '0.75',
        '90': '0.9',
        '95': '0.95',
        '100': '1',
        '105': '1.05',
        '110': '1.1',
        '125': '1.25',
        '150': '1.5',
      },
    },
  },
  plugins: [typography],
};
export default config;
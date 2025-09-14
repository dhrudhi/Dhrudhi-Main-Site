'use client';

import React from 'react';

// Swara - Voice/Communication App Icon
export const SwaraIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="swara-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#14B8A6" />
        <stop offset="50%" stopColor="#0D9488" />
        <stop offset="100%" stopColor="#0F766E" />
      </linearGradient>
    </defs>
    {/* Microphone base */}
    <rect x="28" y="20" width="8" height="20" rx="4" fill="url(#swara-gradient)" />
    {/* Microphone stand */}
    <rect x="30" y="40" width="4" height="8" fill="url(#swara-gradient)" />
    <rect x="24" y="46" width="16" height="2" rx="1" fill="url(#swara-gradient)" />
    {/* Sound waves */}
    <path 
      d="M18 28C18 24 22 20 22 20M20 30C20 28 21 26 21 26M46 28C46 24 42 20 42 20M44 30C44 28 43 26 43 26" 
      stroke="url(#swara-gradient)" 
      strokeWidth="2" 
      strokeLinecap="round"
      fill="none"
    />
    {/* Voice visualization dots */}
    <circle cx="10" cy="32" r="2" fill="#14B8A6" opacity="0.8" />
    <circle cx="54" cy="32" r="2" fill="#14B8A6" opacity="0.8" />
    <circle cx="8" cy="26" r="1.5" fill="#0D9488" opacity="0.6" />
    <circle cx="56" cy="26" r="1.5" fill="#0D9488" opacity="0.6" />
  </svg>
);

// Society Pro - Building/Community Management Icon
export const SocietyProIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="society-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F97316" />
        <stop offset="50%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#C2410C" />
      </linearGradient>
    </defs>
    {/* Main building */}
    <rect x="16" y="20" width="32" height="36" rx="2" fill="url(#society-gradient)" />
    {/* Building windows */}
    <rect x="20" y="26" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="28" y="26" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="36" y="26" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="20" y="34" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="28" y="34" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="36" y="34" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="20" y="42" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="28" y="42" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    <rect x="36" y="42" width="4" height="4" rx="1" fill="#FFF" opacity="0.9" />
    {/* Entrance */}
    <rect x="28" y="48" width="8" height="8" rx="1" fill="#FFF" opacity="0.95" />
    <circle cx="30" cy="52" r="1" fill="url(#society-gradient)" />
    {/* Roof */}
    <path d="M14 20L32 8L50 20H14Z" fill="#C2410C" />
    {/* Side buildings */}
    <rect x="8" y="28" width="6" height="28" rx="1" fill="url(#society-gradient)" opacity="0.8" />
    <rect x="50" y="28" width="6" height="28" rx="1" fill="url(#society-gradient)" opacity="0.8" />
    {/* Small windows on side buildings */}
    <rect x="9" y="32" width="2" height="2" rx="0.5" fill="#FFF" opacity="0.7" />
    <rect x="9" y="38" width="2" height="2" rx="0.5" fill="#FFF" opacity="0.7" />
    <rect x="9" y="44" width="2" height="2" rx="0.5" fill="#FFF" opacity="0.7" />
    <rect x="51" y="32" width="2" height="2" rx="0.5" fill="#FFF" opacity="0.7" />
    <rect x="51" y="38" width="2" height="2" rx="0.5" fill="#FFF" opacity="0.7" />
    <rect x="51" y="44" width="2" height="2" rx="0.5" fill="#FFF" opacity="0.7" />
  </svg>
);

// Personal+ - Health/Productivity Tracker Icon
export const PersonalPlusIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="personal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#14B8A6" />
        <stop offset="50%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#0D9488" />
      </linearGradient>
    </defs>
    {/* Main circular background */}
    <circle cx="32" cy="32" r="28" fill="url(#personal-gradient)" opacity="0.9" />
    {/* Heart shape for health */}
    <path 
      d="M32 44C28 40 20 32 20 26C20 22 23 20 26 20C28 20 30 21 32 23C34 21 36 20 38 20C41 20 44 22 44 26C44 32 36 40 32 44Z" 
      fill="#FFF" 
      opacity="0.95"
    />
    {/* Plus sign overlay on heart */}
    <rect x="30" y="22" width="4" height="16" rx="1" fill="url(#personal-gradient)" />
    <rect x="24" y="28" width="16" height="4" rx="1" fill="url(#personal-gradient)" />
    {/* Activity indicators around the circle */}
    <circle cx="50" cy="18" r="3" fill="#F97316" opacity="0.8" />
    <circle cx="56" cy="32" r="2" fill="#14B8A6" opacity="0.8" />
    <circle cx="50" cy="46" r="2.5" fill="#F97316" opacity="0.8" />
    <circle cx="14" cy="18" r="2" fill="#14B8A6" opacity="0.8" />
    <circle cx="8" cy="32" r="3" fill="#F97316" opacity="0.8" />
    <circle cx="14" cy="46" r="2" fill="#14B8A6" opacity="0.8" />
    {/* Small connecting lines for activity flow */}
    <path 
      d="M47 21L53 29M53 35L47 43M17 21L11 29M11 35L17 43" 
      stroke="#FFF" 
      strokeWidth="1" 
      opacity="0.6" 
      strokeLinecap="round"
    />
  </svg>
);

// Icon mapper for easy access
export const AppIconComponents = {
  'swara-aac': SwaraIcon,
  'society-expense': SocietyProIcon,
  'personal-tracker': PersonalPlusIcon,
} as const;

export type AppIconType = keyof typeof AppIconComponents;
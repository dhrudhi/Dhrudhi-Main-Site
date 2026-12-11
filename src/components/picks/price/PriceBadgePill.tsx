import React from 'react';
import { BadgeCheck, TrendingDown } from 'lucide-react';
import type { PriceBadge } from '@/lib/deals/dealTypes';
import { PRICE_BADGE_HINTS, PRICE_BADGE_LABELS } from '@/lib/deals/priceInsight';

interface Props {
  badge: PriceBadge;
  size?: 'card' | 'page';
  className?: string;
}

/** The Collector's price badge. Verified Drop is green; the "lowest" badges are gold; new listing is neutral. */
export default function PriceBadgePill({ badge, size = 'card', className = '' }: Props) {
  const tone =
    badge === 'VERIFIED_DROP'
      ? 'bg-[#1b6d56] text-white'
      : badge === 'NEW_LISTING'
        ? 'bg-[#f5f1e6] text-[#5a5b56] border border-[#e9ddc3]'
        : 'bg-[#8e723e] text-white';
  const dims = size === 'card' ? 'px-2 py-0.5 text-[10px] gap-1' : 'px-2.5 py-1 text-[11px] gap-1.5';
  const Icon = badge === 'VERIFIED_DROP' ? BadgeCheck : TrendingDown;
  return (
    <span
      data-testid="price-badge"
      data-badge={badge}
      title={PRICE_BADGE_HINTS[badge]}
      className={`inline-flex items-center rounded-md font-bold tracking-wide uppercase shadow-xs ${tone} ${dims} ${className}`}
    >
      {badge !== 'NEW_LISTING' && <Icon className={size === 'card' ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />}
      {PRICE_BADGE_LABELS[badge]}
    </span>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Tag, Clock, CreditCard, ArrowRight, Package, TrendingDown } from 'lucide-react';
import type { PublicDeal } from '@/lib/deals/dealTypes';
import {
  formatCheckedTimestamp,
  formatInrPrice,
  getDealDetailHref,
  getDisplayPrice,
} from '@/lib/deals/dealFormatters';
import MarketplaceBadge from './MarketplaceBadge';

export interface PriceObservation {
  price: number;
  checkedAt?: string;
}

export type DealCardDeal = PublicDeal & {
  featured?: boolean;
  priceHistory?: PriceObservation[];
};

interface DealCardProps {
  deal: DealCardDeal;
}

function formatExpiryRemaining(expiresAt: string | null): string | null {
  if (!expiresAt) return null;
  const targetMs = Date.parse(expiresAt);
  if (!Number.isFinite(targetMs)) return null;
  const diffMs = targetMs - Date.now();
  if (diffMs <= 0) return null;
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}

function buildSparklinePoints(observations: PriceObservation[]): string {
  const prices = observations.map((o) => o.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  return prices
    .map((price, idx) => {
      const x = (idx / (prices.length - 1)) * 88 + 4;
      const y = 20 - ((price - min) / range) * 14;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export default function DealCard({ deal }: DealCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const displayPrice = getDisplayPrice(deal);
  const formattedPrice = formatInrPrice(displayPrice);
  const formattedMrp =
    deal.mrpPrice !== null && displayPrice !== null && deal.mrpPrice > displayPrice
      ? formatInrPrice(deal.mrpPrice)
      : null;

  const showDiscount =
    typeof deal.discountPercent === 'number' &&
    Number.isFinite(deal.discountPercent) &&
    deal.discountPercent > 0;

  const checkedText = formatCheckedTimestamp(deal.sourceUpdatedAt ?? deal.publishedAt);
  const showImage = deal.hasPermittedImage && deal.imageUrl !== null && !imageFailed;

  const validObservations = Array.isArray(deal.priceHistory)
    ? deal.priceHistory.filter((obs) => typeof obs.price === 'number' && Number.isFinite(obs.price))
    : [];
  const showPriceHistory = validObservations.length >= 2;
  const lowestObservedPrice = showPriceHistory
    ? Math.min(...validObservations.map((o) => o.price))
    : null;
  const highestObservedPrice = showPriceHistory
    ? Math.max(...validObservations.map((o) => o.price))
    : null;

  const expiryRemaining = formatExpiryRemaining(deal.expiresAt);
  const canClaimDirectly = Boolean(deal.hasVerifiedAffiliateUrl && deal.affiliateUrl);

  return (
    <article className="picks-card group h-full flex flex-col overflow-hidden">
      {/* Product image or neutral placeholder */}
      <div className="relative h-[126px] w-full bg-[#f8f4eb] border-b border-[#e8e2d3] overflow-hidden flex items-center justify-center">
        {showImage && deal.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deal.imageUrl}
            alt={deal.imageAlt ?? deal.title}
            width={400}
            height={260}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 text-[#5a5b56] p-3 text-center">
            <Package className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
            <span className="text-[11px] font-medium">No preview image</span>
          </div>
        )}

        {showDiscount && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#8e723e] text-white text-[10px] font-bold tracking-wide uppercase shadow-xs">
            {Math.round(deal.discountPercent as number)}% OFF
          </span>
        )}
      </div>

      {/* Card body */}
      <div className="p-3 flex-1 flex flex-col gap-1.5">
        <div className="space-y-0.5">
          {deal.brand && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5a5b56]">
              {deal.brand}
            </p>
          )}
          <h3 className="text-[13px] font-semibold text-[#191917] leading-snug line-clamp-2 min-h-[2.1rem]">
            <Link
              href={getDealDetailHref(deal.id)}
              aria-label={`View Deal: ${deal.title}`}
              className="hover:text-[#1b6d56] transition-colors focus:outline-none focus:underline"
            >
              {deal.title}
            </Link>
          </h3>
        </div>

        {/* Price hierarchy + marketplace logo at right */}
        {(formattedPrice || formattedMrp || deal.marketplace) && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-baseline gap-2 flex-wrap">
              {formattedPrice && (
                <span className="text-xl font-bold text-[#191917] tracking-tight">
                  {formattedPrice}
                </span>
              )}
              {formattedMrp && (
                <span className="text-xs text-[#5a5b56] line-through">
                  {formattedMrp}
                </span>
              )}
            </div>
            <MarketplaceBadge marketplace={deal.marketplace} className="shrink-0" />
          </div>
        )}

        {/* Coupon & bank offers (only when available) */}
        {(deal.couponCode || deal.bankOfferText) && (
          <div className="space-y-1.5 text-xs">
            {deal.couponCode && (
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f5f1e6] border border-[#e9ddc3] text-[#191917] text-[11px] font-medium">
                <Tag className="w-3 h-3 shrink-0 text-[#b29c62]" aria-hidden="true" />
                <span>Coupon: {deal.couponCode}</span>
              </div>
            )}
            {deal.bankOfferText && (
              <p className="flex items-start gap-1.5 text-[#5a5b56] leading-relaxed">
                <CreditCard className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1b6d56]" aria-hidden="true" />
                <span className="line-clamp-2">{deal.bankOfferText}</span>
              </p>
            )}
          </div>
        )}

        {/* Gated Price History Mini-Chart (only when 2+ real observations exist) */}
        {showPriceHistory && lowestObservedPrice !== null && (
          <div className="rounded-xl bg-[#fcfbf6] border border-[#e9ddc3] px-2.5 py-2 flex items-center justify-between gap-2 text-[11px] text-[#5a5b56]">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1 font-semibold text-[#191917]">
                <TrendingDown className="w-3 h-3 text-[#1b6d56]" aria-hidden="true" />
                <span>Price History</span>
              </div>
              <p>
                Lowest observed: {formatInrPrice(lowestObservedPrice)}
                {highestObservedPrice && highestObservedPrice > lowestObservedPrice
                  ? ` (from ${formatInrPrice(highestObservedPrice)})`
                  : ''}
              </p>
            </div>
            <svg
              width="96"
              height="24"
              viewBox="0 0 96 24"
              aria-hidden="true"
              className="shrink-0"
            >
              <polyline
                fill="none"
                stroke="#b29c62"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildSparklinePoints(validObservations)}
              />
            </svg>
          </div>
        )}

        {/* Footer CTA + Disclosure + Optional Real Expiry */}
        <div className="mt-auto pt-1.5 space-y-1">
          {canClaimDirectly && deal.affiliateUrl ? (
            <a
              href={deal.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="picks-btn-ripple w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#1b6d56] hover:bg-[#164f3c] text-white text-xs font-semibold tracking-wide shadow-xs"
            >
              <span>Claim Deal</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          ) : (
            <Link
              href={getDealDetailHref(deal.id)}
              className="picks-btn-ripple w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#1b6d56] hover:bg-[#164f3c] text-white text-xs font-semibold tracking-wide shadow-xs"
            >
              <span>View Deal</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}

          <div className="flex flex-col items-center gap-0.5 text-[10px] text-[#5a5b56] text-center leading-tight">
            {canClaimDirectly ? (
              <span>
                Affiliate link - Checked {checkedText ?? 'recently'}, may change
              </span>
            ) : checkedText ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Checked {checkedText}</span>
              </span>
            ) : null}

            {expiryRemaining && (
              <span className="inline-flex items-center gap-1 font-medium text-[#827248]">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Deal ends in {expiryRemaining}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

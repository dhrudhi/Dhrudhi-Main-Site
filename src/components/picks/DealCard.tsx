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
  /** Pre-rendered deal page (/picks/deal/<slug>-<id>/), when the deal was in the build snapshot. */
  pagePath?: string;
};

interface DealCardProps {
  deal: DealCardDeal;
  isPreview?: boolean;
}

function formatExpiryRemaining(expiresAt: string | null): string | null {
  if (!expiresAt) return null;
  const targetMs = Date.parse(expiresAt);
  if (!Number.isFinite(targetMs)) return null;
  const diffMs = targetMs - Date.now();
  if (diffMs <= 0) return null;
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  if (diffMs > sevenDaysMs) {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(targetMs));
    return `Ends ${formatted}`;
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `Deal ends in ${days}d ${hours}h`;
  return `Deal ends in ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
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

export default function DealCard({ deal, isPreview = false }: DealCardProps) {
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

  const expiryRemaining = formatExpiryRemaining(deal.expiresAt);
  const canClaimDirectly = Boolean(deal.hasVerifiedAffiliateUrl && deal.affiliateUrl);
  const storeName = deal.marketplace?.trim() || null;
  const detailHref = deal.pagePath ?? getDealDetailHref(deal.id);
  const ctaLabel = storeName ? `Claim Deal on ${storeName}` : 'Claim Deal';

  return (
    <article className="picks-card group relative h-full flex flex-col overflow-hidden">
      {/* Product image or neutral placeholder */}
      <div
        className={`relative h-[116px] w-full overflow-hidden flex items-center justify-center ${
          showImage && deal.imageUrl ? 'bg-white' : 'bg-[#f8f4eb] border-b border-[#e8e2d3]'
        }`}
      >
        {showImage && deal.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deal.imageUrl}
            alt={deal.imageAlt ?? deal.title}
            width={400}
            height={240}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-contain p-1.5 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 text-[#5a5b56] p-2 text-center">
            <Package className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
            <span className="text-[10px] font-medium">No preview image</span>
          </div>
        )}

        {showDiscount && (
          <span
            data-testid="deal-badge"
            className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#8e723e] text-white text-[10px] font-bold tracking-wide uppercase shadow-xs"
          >
            {Math.round(deal.discountPercent as number)}% OFF
          </span>
        )}

        {/* Store stamp beside the product image: official logo file, or plain text when none exists */}
        {deal.marketplace && (
          <span
            data-testid="deal-store-stamp"
            className="absolute top-2 right-2 h-6 px-2 inline-flex items-center rounded-md bg-white/95 border border-[#efe6cf] shadow-xs"
          >
            <MarketplaceBadge marketplace={deal.marketplace} variant="card" isPreview={isPreview} />
          </span>
        )}
      </div>

      {/* Card body */}
      <div className="p-2.5 flex-1 flex flex-col gap-1">
        <div className="space-y-0.5">
          {deal.brand && (
            <p
              data-testid="deal-brand"
              className="text-[10px] font-semibold uppercase tracking-wider text-[#5a5b56] leading-none"
            >
              {deal.brand}
            </p>
          )}
          <h3 className="text-[13px] font-semibold text-[#191917] leading-tight line-clamp-2 min-h-[2rem]">
            {canClaimDirectly && deal.affiliateUrl ? (
              // Stretched link: the ::before overlay makes the whole card the affiliate link.
              // Nothing interactive is nested inside it; the "Details" link is a sibling above the overlay.
              <a
                href={deal.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                aria-label={`${ctaLabel}: ${deal.title}`}
                className="before:content-[''] before:absolute before:inset-0 before:z-[1] hover:text-[#1b6d56] transition-colors focus:outline-none focus-visible:before:ring-2 focus-visible:before:ring-[#1b6d56] focus-visible:before:ring-inset focus-visible:before:rounded-[inherit]"
              >
                {deal.title}
              </a>
            ) : (
              <Link
                href={detailHref}
                prefetch={deal.pagePath ? undefined : false}
                aria-label={`View Deal: ${deal.title}`}
                className="hover:text-[#1b6d56] transition-colors focus:outline-none focus:underline"
              >
                {deal.title}
              </Link>
            )}
          </h3>
        </div>

        {/* Price hierarchy (store logo now sits on the image) */}
        {(formattedPrice || formattedMrp) && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              {formattedPrice && (
                <span
                  data-testid="deal-price"
                  className="text-lg font-bold text-[#191917] tracking-tight leading-none"
                >
                  {formattedPrice}
                </span>
              )}
              {formattedMrp && (
                <span
                  data-testid="deal-mrp"
                  className="text-[11px] text-[#5a5b56] line-through leading-none"
                >
                  {formattedMrp}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Coupon & bank offers (only when available) */}
        {(deal.couponCode || deal.bankOfferText) && (
          <div className="space-y-1 text-[11px]">
            {deal.couponCode && (
              <div
                data-testid="deal-coupon"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f5f1e6] border border-[#e9ddc3] text-[#191917] text-[10px] font-medium"
              >
                <Tag className="w-3 h-3 shrink-0 text-[#b29c62]" aria-hidden="true" />
                <span>Coupon: {deal.couponCode}</span>
              </div>
            )}
            {deal.bankOfferText && (
              <p className="flex items-start gap-1 text-[#5a5b56] leading-tight">
                <CreditCard className="w-3 h-3 shrink-0 mt-0.5 text-[#1b6d56]" aria-hidden="true" />
                <span className="line-clamp-1">{deal.bankOfferText}</span>
              </p>
            )}
          </div>
        )}

        {/* Gated Price History Mini-Chart (only when 2+ real observations exist) */}
        {showPriceHistory && lowestObservedPrice !== null && (
          <div className="rounded-lg bg-[#fcfbf6] border border-[#e9ddc3] px-2 py-1 flex items-center justify-between gap-1.5 text-[10px] text-[#5a5b56] leading-tight">
            <div>
              <div className="inline-flex items-center gap-1 font-semibold text-[#191917]">
                <TrendingDown className="w-3 h-3 text-[#1b6d56]" aria-hidden="true" />
                <span>Price History</span>
              </div>
              <p className="truncate max-w-[120px]">
                Lowest: {formatInrPrice(lowestObservedPrice)}
              </p>
            </div>
            <svg
              width="72"
              height="18"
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

        {/* Footer CTA + Disclosure (uniform height so Claim Deal shares one baseline across cards) */}
        <div className="mt-auto pt-1 space-y-1.5">
          {expiryRemaining && (
            <div
              data-testid="deal-expiry"
              className="flex items-center justify-center gap-1 text-[10px] font-medium text-[#827248] leading-tight"
            >
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{expiryRemaining}</span>
            </div>
          )}

          {canClaimDirectly && deal.affiliateUrl ? (
            <span
              data-testid="deal-cta"
              className="picks-cta-shimmer w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1b6d56] group-hover:bg-[#164f3c] text-white text-xs font-semibold tracking-wide shadow-xs transition-colors"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          ) : (
            <span
              data-testid="deal-link-unavailable"
              aria-disabled="true"
              className="w-full inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-[#e8e2d3] text-[#5a5b56] text-xs font-semibold tracking-wide"
            >
              Link unavailable
            </span>
          )}

          <div className="min-h-[26px] flex items-start justify-center text-[10px] text-[#5a5b56] text-center leading-[1.3]">
            {canClaimDirectly ? (
              <span data-testid="deal-disclosure" className="break-words">
                Affiliate link - Checked {checkedText ?? 'recently'}, may change
                <span aria-hidden="true"> · </span>
                <Link
                  href={detailHref}
                  prefetch={deal.pagePath ? undefined : false}
                  aria-label={`View Deal: ${deal.title}`}
                  className="relative z-[2] underline underline-offset-2 hover:text-[#1b6d56]"
                >
                  Details
                </Link>
              </span>
            ) : checkedText ? (
              <span data-testid="deal-disclosure" className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Checked {checkedText}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

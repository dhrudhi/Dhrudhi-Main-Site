'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, CreditCard, Package, Tag } from 'lucide-react';
import { fetchPublishedDealById } from '@/lib/deals/dealRepository';
import { formatCheckedTimestamp, formatInrPrice, getDisplayPrice } from '@/lib/deals/dealFormatters';
import type { PublicDeal } from '@/lib/deals/dealTypes';
import MarketplaceBadge from './MarketplaceBadge';
import PriceBadgePill from './price/PriceBadgePill';
import PriceHistoryPanel from './price/PriceHistoryPanel';
import { claimBadge } from '@/lib/deals/priceInsight';

type DetailState =
  | { kind: 'loading' }
  | { kind: 'found'; deal: PublicDeal }
  | { kind: 'missing'; message: string }
  | { kind: 'error'; message: string };

const MISSING_COPY: Record<string, string> = {
  not_found: 'We could not find this deal. It may have been removed.',
  unavailable: 'This deal is no longer available.',
  expired: 'This deal has expired.',
  invalid: 'This deal link is not valid.',
};

async function lookupPrerenderedPath(id: string): Promise<string | null> {
  try {
    const res = await fetch('/picks/deal-paths.json', { cache: 'no-cache' });
    if (!res.ok) return null;
    const map = (await res.json()) as Record<string, unknown>;
    const path = map[id];
    return typeof path === 'string' && path.startsWith('/picks/deal/') ? path : null;
  } catch {
    return null;
  }
}

function DealDetailInner({ previewDeals }: { previewDeals?: PublicDeal[] }) {
  const id = useSearchParams().get('id') ?? '';
  const [state, setState] = useState<DetailState>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) {
        setState({ kind: 'missing', message: MISSING_COPY.invalid });
        return;
      }
      if (previewDeals) {
        const hit = previewDeals.find((d) => d.id === id);
        setState(hit ? { kind: 'found', deal: hit } : { kind: 'missing', message: MISSING_COPY.not_found });
        return;
      }
      // Old /picks/deal/?id=<doc id> links (WhatsApp posts) move to the pre-rendered page when one exists.
      const pagePath = await lookupPrerenderedPath(id);
      if (cancelled) return;
      if (pagePath) {
        window.location.replace(pagePath);
        return;
      }
      const res = await fetchPublishedDealById(id);
      if (cancelled) return;
      if (res.status === 'found') setState({ kind: 'found', deal: res.deal });
      else if (res.status === 'error' || res.status === 'not_configured')
        setState({ kind: 'error', message: res.message });
      else setState({ kind: 'missing', message: MISSING_COPY[res.status] ?? MISSING_COPY.not_found });
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id, previewDeals]);

  return (
    <div className="picks-container py-8 min-h-[60vh]">
      <Link
        href="/picks/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5a5b56] hover:text-[#1b6d56] mb-5"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>All picks</span>
      </Link>

      {state.kind === 'loading' && (
        <div aria-busy="true" className="h-64 rounded-2xl bg-[#f5f1e6] animate-pulse" />
      )}

      {(state.kind === 'missing' || state.kind === 'error') && (
        <div role="status" className="rounded-2xl border border-[#e8e2d3] bg-white p-8 text-center space-y-3">
          <h1 className="picks-serif font-bold text-2xl text-[#191917]">
            {state.kind === 'missing' ? 'Deal not available' : 'Could not load this deal'}
          </h1>
          <p className="text-sm text-[#5a5b56]">{state.message}</p>
          <Link
            href="/picks/"
            className="inline-flex items-center px-5 h-10 rounded-xl bg-[#1b6d56] text-white text-sm font-semibold"
          >
            See current picks
          </Link>
        </div>
      )}

      {state.kind === 'found' && <DealBody deal={state.deal} />}
    </div>
  );
}

function DealBody({ deal }: { deal: PublicDeal }) {
  const [imageFailed, setImageFailed] = useState(false);
  const price = getDisplayPrice(deal);
  const formattedPrice = formatInrPrice(price);
  const formattedMrp =
    deal.mrpPrice !== null && price !== null && deal.mrpPrice > price ? formatInrPrice(deal.mrpPrice) : null;
  const priceBadge = claimBadge(deal.priceInsight);
  const checked = formatCheckedTimestamp(deal.sourceUpdatedAt ?? deal.publishedAt);
  const showImage = deal.hasPermittedImage && deal.imageUrl !== null && !imageFailed;
  const canClaim = Boolean(deal.hasVerifiedAffiliateUrl && deal.affiliateUrl);

  return (
    <article className="grid md:grid-cols-2 gap-6 rounded-2xl border border-[#e8e2d3] bg-white p-5 md:p-7">
      <div className="relative rounded-xl bg-white flex items-center justify-center min-h-[260px] overflow-hidden border border-[#f0ebdc]">
        {showImage && deal.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deal.imageUrl}
            alt={deal.imageAlt ?? deal.title}
            onError={() => setImageFailed(true)}
            className="w-full max-h-[420px] object-contain mix-blend-multiply"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-[#5a5b56]">
            <Package className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs font-medium">No preview image</span>
          </div>
        )}
        {priceBadge && <PriceBadgePill badge={priceBadge} size="page" className="absolute top-3 left-3" />}
      </div>

      <div className="flex flex-col gap-3 min-w-0">
        {deal.brand && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5a5b56]">{deal.brand}</p>
        )}
        <h1 className="picks-serif font-bold text-2xl md:text-3xl leading-tight text-[#191917]">{deal.title}</h1>

        <div className="flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-2">
            {formattedPrice && <span className="text-3xl font-bold text-[#191917]">{formattedPrice}</span>}
            {formattedMrp && <span className="text-sm line-through text-[#5a5b56]">{formattedMrp}</span>}
          </div>
          {deal.marketplace && <MarketplaceBadge marketplace={deal.marketplace} />}
        </div>

        {(deal.couponCode || deal.bankOfferText || deal.offerText) && (
          <ul className="space-y-1.5 text-sm text-[#191917]">
            {deal.couponCode && (
              <li className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#f5f1e6] border border-[#e9ddc3]">
                <Tag className="w-3.5 h-3.5 text-[#b29c62]" aria-hidden="true" />
                <span>Coupon: {deal.couponCode}</span>
              </li>
            )}
            {deal.bankOfferText && (
              <li className="flex items-start gap-2">
                <CreditCard className="w-4 h-4 mt-0.5 text-[#b29c62] shrink-0" aria-hidden="true" />
                <span>{deal.bankOfferText}</span>
              </li>
            )}
            {deal.offerText && <li className="text-[#5a5b56]">{deal.offerText}</li>}
          </ul>
        )}

        <PriceHistoryPanel insight={deal.priceInsight} />

        <div className="mt-auto pt-3 space-y-2">
          {canClaim && deal.affiliateUrl ? (
            <a
              href={deal.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-[#1b6d56] hover:bg-[#164f3c] text-white text-sm font-semibold"
            >
              <span>Claim Deal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="w-full inline-flex items-center justify-center h-11 rounded-xl bg-[#e8e2d3] text-[#5a5b56] text-sm font-semibold"
            >
              Link unavailable
            </span>
          )}
          {checked && (
            <p className="flex items-center justify-center gap-1 text-[11px] text-[#5a5b56]">
              <Clock className="w-3 h-3" aria-hidden="true" />
              <span>
                {canClaim ? 'Affiliate link - ' : ''}Price checked {checked}, may change
              </span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function PicksDealDetail({ previewDeals }: { previewDeals?: PublicDeal[] }) {
  return (
    <Suspense fallback={<div className="picks-container py-8 min-h-[60vh]" />}>
      <DealDetailInner previewDeals={previewDeals} />
    </Suspense>
  );
}

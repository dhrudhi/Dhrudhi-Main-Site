import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, Clock, CreditCard, Package, Tag } from 'lucide-react';
import MarketplaceBadge from '@/components/picks/MarketplaceBadge';
import PriceBadgePill from '@/components/picks/price/PriceBadgePill';
import PriceHistoryPanel from '@/components/picks/price/PriceHistoryPanel';
import AffiliateNote from './AffiliateNote';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import StaticDealGrid from './StaticDealGrid';
import { formatInrPrice, getDisplayPrice } from '@/lib/deals/dealFormatters';
import {
  breadcrumbJsonLd,
  categoryPath,
  dealCheckedAt,
  dealDiscountPercent,
  dealGroup,
  dealMrp,
  formatIst,
  formatIstDate,
  groupLabel,
  outboundRel,
  productJsonLd,
  storePath,
  truncateWords,
  type BreadcrumbItem,
} from '@/lib/deals/dealSeo';
import type { DealsIndexEntry } from '@/lib/deals/picksLifecycle';
import { toCardDeal } from '@/lib/deals/picksSnapshot';
import { claimBadge } from '@/lib/deals/priceInsight';

interface Props {
  entry: DealsIndexEntry;
  related: DealsIndexEntry[];
}

export function dealBreadcrumbs(entry: DealsIndexEntry): BreadcrumbItem[] {
  const group = dealGroup(entry.deal);
  return [
    { name: 'Home', path: '/' },
    { name: 'Picks', path: '/picks/' },
    { name: groupLabel(group), path: categoryPath(group) },
    { name: truncateWords(entry.deal.title, 60), path: entry.path },
  ];
}

export default function StaticDealPage({ entry, related }: Props) {
  const { deal } = entry;
  const gone = entry.state === 'gone';
  const group = dealGroup(deal);
  const price = getDisplayPrice(deal);
  const formattedPrice = formatInrPrice(price);
  const mrp = gone ? null : formatInrPrice(dealMrp(deal));
  const discount = gone ? null : dealDiscountPercent(deal);
  // Headline claim comes only from our own price history, never from the MRP discount.
  const badge = gone ? null : claimBadge(deal.priceInsight);
  const checkedIso = dealCheckedAt(deal);
  const showImage = deal.hasPermittedImage && deal.imageUrl !== null;
  const canClaim = !gone && Boolean(deal.hasVerifiedAffiliateUrl && deal.affiliateUrl);
  const store = deal.marketplace?.trim() || null;
  const crumbs = dealBreadcrumbs(entry);
  const product = gone ? null : productJsonLd(deal, entry.path);

  return (
    <div className="picks-container py-6 md:py-8 min-h-[60vh] space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      {product && <JsonLd data={product} />}

      <div>
        <Breadcrumbs items={crumbs} />

        {gone && (
          <div
            role="status"
            data-testid="deal-gone-banner"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-[#f2d0a9] bg-[#fef3e8] px-4 py-3 text-sm text-[#92661d]"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#191917]">No longer available.</strong> This deal ended or went out of stock
              {entry.goneSince ? ` (noticed ${formatIstDate(entry.goneSince)})` : ''}. The price below is the last one we
              saw, not a current price. See similar live deals below.
            </p>
          </div>
        )}

        <article
          data-deal-id={deal.dealId}
          className="grid md:grid-cols-2 gap-6 rounded-2xl border border-[#e8e2d3] bg-white p-5 md:p-7"
        >
          <div className="relative rounded-xl bg-white flex items-center justify-center aspect-square md:aspect-auto md:min-h-[360px] overflow-hidden border border-[#f0ebdc]">
            {showImage && deal.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={deal.imageUrl}
                alt={deal.imageAlt ?? deal.title}
                width={600}
                height={600}
                fetchPriority="high"
                decoding="async"
                className={`w-full h-full max-h-[420px] object-contain mix-blend-multiply ${gone ? 'opacity-60 grayscale' : ''}`}
              />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-[#5a5b56]">
                <Package className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
                <span className="text-xs font-medium">No preview image</span>
              </div>
            )}
            {badge && <PriceBadgePill badge={badge} size="page" className="absolute top-3 left-3" />}
          </div>

          <div className="flex flex-col gap-3 min-w-0">
            <h1 className="picks-serif font-bold text-2xl md:text-3xl leading-tight text-[#191917] break-words">
              {deal.title}
            </h1>

            <div className="flex items-end justify-between gap-3">
              {gone ? (
                <p data-testid="deal-price" className="text-sm text-[#5a5b56]">
                  Last seen price:{' '}
                  <span className="text-xl font-bold text-[#5a5b56]">{formattedPrice ?? 'not recorded'}</span>
                </p>
              ) : (
                <div className="flex items-baseline gap-2 flex-wrap">
                  {formattedPrice && (
                    <span data-testid="deal-price" className="text-3xl font-bold text-[#191917]">
                      {formattedPrice}
                    </span>
                  )}
                  {mrp && (
                    <span className="text-sm text-[#5a5b56]">
                      MRP <span className="line-through">{mrp}</span>
                    </span>
                  )}
                  {discount !== null && (
                    <span className="text-sm font-semibold text-[#1b6d56]">{discount}% off</span>
                  )}
                </div>
              )}
              {store && <MarketplaceBadge marketplace={store} />}
            </div>

            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              {store && (
                <>
                  <dt className="text-[#5a5b56]">Store</dt>
                  <dd>
                    <Link href={storePath(store)} className="font-medium text-[#191917] hover:text-[#1b6d56] underline-offset-2 hover:underline">
                      {store}
                    </Link>
                  </dd>
                </>
              )}
              <dt className="text-[#5a5b56]">Category</dt>
              <dd>
                <Link href={categoryPath(group)} className="font-medium text-[#191917] hover:text-[#1b6d56] underline-offset-2 hover:underline">
                  {groupLabel(group)}
                </Link>
                {deal.category && deal.category !== groupLabel(group) ? (
                  <span className="text-[#5a5b56]"> · {deal.category}</span>
                ) : null}
              </dd>
            </dl>

            {!gone && (deal.couponCode || deal.bankOfferText || deal.offerText) && (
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

            {!gone && <PriceHistoryPanel insight={deal.priceInsight} />}

            <div className="mt-auto pt-3 space-y-2">
              {canClaim && deal.affiliateUrl ? (
                <a
                  href={deal.affiliateUrl}
                  target="_blank"
                  rel={outboundRel(deal)}
                  data-testid="deal-outbound"
                  className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-[#1b6d56] hover:bg-[#164f3c] text-white text-sm font-semibold"
                >
                  <span>{store ? `Claim Deal on ${store}` : 'Claim Deal'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="w-full inline-flex items-center justify-center h-11 rounded-xl bg-[#e8e2d3] text-[#5a5b56] text-sm font-semibold"
                >
                  {gone ? 'No longer available' : 'Link unavailable'}
                </span>
              )}
              <p data-testid="deal-last-checked" className="flex items-center justify-center gap-1 text-[11px] text-[#5a5b56]">
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span>
                  {gone ? 'Price last seen' : 'Last checked'} <time dateTime={checkedIso}>{formatIst(checkedIso)}</time>
                  {gone ? '' : ', may change'}
                </span>
              </p>
            </div>
          </div>
        </article>
      </div>

      {related.length > 0 && (
        <div className="space-y-3.5">
          <h2 className="font-bold text-[22px] text-[#191917] tracking-[-0.02em]">
            {gone ? 'Similar live deals' : `More ${groupLabel(group)} deals`}
          </h2>
          <StaticDealGrid deals={related.map(toCardDeal)} label={gone ? 'Similar live deals' : 'Related deals'} />
        </div>
      )}

      <AffiliateNote />
    </div>
  );
}

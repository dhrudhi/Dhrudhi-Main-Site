'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Tag, Clock, CreditCard, ArrowRight, Package } from 'lucide-react';
import type { PublicDeal } from '@/lib/deals/dealTypes';
import {
  formatCheckedTimestamp,
  formatInrPrice,
  getDealDetailHref,
  getDisplayPrice,
} from '@/lib/deals/dealFormatters';

interface DealCardProps {
  deal: PublicDeal;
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

  return (
    <article className="group bg-white rounded-2xl border border-[#E5EBE6] shadow-xs hover:shadow-md hover:border-[#C9D7CD] transition-all duration-200 flex flex-col overflow-hidden">
      {/* Product image or neutral placeholder */}
      <div className="relative aspect-[4/3] w-full bg-[#F4F6F4] border-b border-[#EEF2EE] overflow-hidden flex items-center justify-center">
        {showImage && deal.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deal.imageUrl}
            alt={deal.imageAlt ?? deal.title}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-[#6B7A71] p-6 text-center">
            <Package className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs font-medium">No preview image</span>
          </div>
        )}

        {showDiscount && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#2F5D46] text-white text-xs font-semibold tracking-tight">
            {Math.round(deal.discountPercent as number)}% OFF
          </span>
        )}

        {deal.marketplace && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 border border-[#DDE5DF] text-[#2F4137] text-xs font-medium">
            {deal.marketplace}
          </span>
        )}
      </div>

      {/* Card body */}
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="space-y-1">
          {deal.brand && (
            <p className="text-xs font-medium uppercase tracking-wider text-[#5B6B62]">
              {deal.brand}
            </p>
          )}
          <h2 className="text-base font-semibold text-[#1B2620] leading-snug line-clamp-2">
            <Link
              href={getDealDetailHref(deal.id)}
              className="hover:text-[#2F5D46] transition-colors focus:outline-none focus:underline"
            >
              {deal.title}
            </Link>
          </h2>
        </div>

        {/* Price hierarchy */}
        {(formattedPrice || formattedMrp) && (
          <div className="flex items-baseline gap-2.5 flex-wrap pt-1">
            {formattedPrice && (
              <span className="text-xl font-bold text-[#1B2620] tracking-tight">
                {formattedPrice}
              </span>
            )}
            {formattedMrp && (
              <span className="text-sm text-[#7A8780] line-through">
                {formattedMrp}
              </span>
            )}
          </div>
        )}

        {/* Coupon & bank offers (only when available) */}
        {(deal.couponCode || deal.bankOfferText) && (
          <div className="space-y-1.5 pt-1 text-xs">
            {deal.couponCode && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9F0EB] text-[#244A37] font-medium">
                <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Coupon: {deal.couponCode}</span>
              </div>
            )}
            {deal.bankOfferText && (
              <p className="flex items-start gap-1.5 text-[#4B5951] leading-relaxed">
                <CreditCard className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#3D6B52]" aria-hidden="true" />
                <span className="line-clamp-2">{deal.bankOfferText}</span>
              </p>
            )}
          </div>
        )}

        {/* Footer row */}
        <div className="mt-auto pt-3 border-t border-[#F0F3F0] flex items-center justify-between gap-3">
          {checkedText ? (
            <span className="inline-flex items-center gap-1 text-xs text-[#64736A]">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Checked {checkedText}</span>
            </span>
          ) : (
            <span />
          )}

          <Link
            href={getDealDetailHref(deal.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2F5D46] hover:bg-[#244937] text-white text-xs font-semibold transition-colors shrink-0"
          >
            <span>View Deal</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

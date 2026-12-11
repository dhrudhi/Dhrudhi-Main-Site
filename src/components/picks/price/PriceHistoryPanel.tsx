import React from 'react';
import Link from 'next/link';
import { LineChart } from 'lucide-react';
import type { PriceInsight } from '@/lib/deals/dealTypes';
import { formatInrPrice } from '@/lib/deals/dealFormatters';
import { formatIst, formatIstDate } from '@/lib/deals/dealSeo';
import { HOW_WE_VERIFY_PATH, PRICE_BADGE_HINTS, chartGeometry, hasChart } from '@/lib/deals/priceInsight';
import PriceBadgePill from './PriceBadgePill';

const W = 320;
const H = 96;

/**
 * Price history on a deal page: the badge, "usual price" and "lowest in 30 days" lines, and a small
 * step chart. Until there is enough history it shows "Tracking started <date>" and makes no claim.
 */
export default function PriceHistoryPanel({ insight }: { insight: PriceInsight | null | undefined }) {
  if (!insight || (!insight.trackingSince && insight.series.length === 0)) return null;
  const chart = hasChart(insight) ? chartGeometry(insight.series, insight.usualPrice, W, H) : null;
  const since = insight.trackingSince ? formatIstDate(insight.trackingSince) : null;
  const usual = formatInrPrice(insight.usualPrice);
  const low30 = formatInrPrice(insight.lowest30d);

  return (
    <section
      data-testid="price-history"
      aria-labelledby="price-history-heading"
      className="rounded-xl border border-[#e8e2d3] bg-[#fdfaf1] p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 id="price-history-heading" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#191917]">
          <LineChart className="w-4 h-4 text-[#b29c62]" aria-hidden="true" />
          Price history
        </h2>
        {insight.badge && <PriceBadgePill badge={insight.badge} size="page" />}
      </div>

      {insight.badge && insight.badge !== 'NEW_LISTING' && (
        <p className="text-xs text-[#5a5b56]">{PRICE_BADGE_HINTS[insight.badge]}</p>
      )}

      {(usual || low30) && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
          {usual && (
            <>
              <dt className="text-[#5a5b56]">Usual price we&apos;ve seen</dt>
              <dd data-testid="usual-price" className="font-semibold text-[#191917]">{usual}</dd>
            </>
          )}
          {low30 && (
            <>
              <dt className="text-[#5a5b56]">Lowest in 30 days</dt>
              <dd data-testid="lowest-30d" className="font-semibold text-[#191917]">{low30}</dd>
            </>
          )}
        </dl>
      )}

      {chart ? (
        <figure className="space-y-1">
          <svg
            data-testid="price-chart"
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            height={H}
            role="img"
            aria-label={`Price over the last 90 days, from ${formatInrPrice(chart.minPrice)} to ${formatInrPrice(chart.maxPrice)}`}
            className="block"
            preserveAspectRatio="none"
          >
            {chart.usualY !== null && (
              <line
                x1={0}
                x2={W}
                y1={chart.usualY}
                y2={chart.usualY}
                stroke="#b29c62"
                strokeWidth={1}
                strokeDasharray="4 3"
                vectorEffect="non-scaling-stroke"
              />
            )}
            <path d={chart.path} fill="none" stroke="#1b6d56" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <circle cx={chart.lowest.x} cy={chart.lowest.y} r={3} fill="#1b6d56" />
          </svg>
          <figcaption className="flex justify-between text-[11px] text-[#5a5b56]">
            <span>{since ? `Since ${since}` : 'Last 90 days'}</span>
            <span>
              Low {formatInrPrice(chart.minPrice)} · High {formatInrPrice(chart.maxPrice)}
              {chart.usualY !== null ? ' · dashed = usual' : ''}
            </span>
          </figcaption>
        </figure>
      ) : (
        <p data-testid="price-history-empty" className="rounded-lg border border-dashed border-[#e9ddc3] bg-white px-3 py-2.5 text-xs text-[#5a5b56]">
          {since ? <>Tracking started {since}. </> : null}
          We need about two weeks of prices before we show a chart or say whether this price is low.
        </p>
      )}

      <p className="text-[11px] text-[#5a5b56]">
        {insight.lastCheckedAt ? (
          <>
            Our last recorded price: <time dateTime={insight.lastCheckedAt}>{formatIst(insight.lastCheckedAt)}</time>. Prices can
            change after our last check.{' '}
          </>
        ) : (
          'Prices can change after our last check. '
        )}
        <Link href={HOW_WE_VERIFY_PATH} className="font-semibold text-[#1b6d56] hover:underline">
          How we verify prices
        </Link>
      </p>
    </section>
  );
}

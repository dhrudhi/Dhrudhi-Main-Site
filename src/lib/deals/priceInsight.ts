/**
 * Display helpers for the Collector's price history. The site only shows what the Collector's rules
 * decided; nothing here computes or upgrades a badge.
 */
import type { PriceBadge, PriceInsight, PricePoint } from './dealTypes';

export const PRICE_BADGE_LABELS: Record<PriceBadge, string> = {
  VERIFIED_DROP: 'Verified Drop',
  LOWEST_90D: 'Lowest in 90 days',
  LOWEST_30D: 'Lowest in 30 days',
  NEW_LISTING: 'New listing',
};

export const PRICE_BADGE_HINTS: Record<PriceBadge, string> = {
  VERIFIED_DROP: 'At least 10% under the usual price we have seen in the last 30 days, and at its 30-day low.',
  LOWEST_90D: 'The lowest price we have recorded in the last 90 days.',
  LOWEST_30D: 'The lowest price we have recorded in the last 30 days.',
  NEW_LISTING: 'We only started tracking this price recently, so we make no claim about it yet.',
};

export const HOW_WE_VERIFY_PATH = '/picks/how-we-verify-prices/';

/** A badge that says the price is low (shown on cards). NEW_LISTING is not a claim. */
export function claimBadge(insight: PriceInsight | null | undefined): Exclude<PriceBadge, 'NEW_LISTING'> | null {
  const badge = insight?.badge ?? null;
  return badge && badge !== 'NEW_LISTING' ? badge : null;
}

/** Enough recorded history to draw a chart: at least 2 points and not a new listing. */
export function hasChart(insight: PriceInsight | null | undefined): boolean {
  return Boolean(insight && insight.badge !== 'NEW_LISTING' && insight.series.length >= 2);
}

export interface ChartGeometry {
  path: string;
  points: { x: number; y: number; p: number; t: string }[];
  minPrice: number;
  maxPrice: number;
  lowest: { x: number; y: number; p: number };
  usualY: number | null;
}

/**
 * Step-line geometry for a small price chart in a width x height box. Time on x, price on y.
 * A price holds until the next one we recorded, so the line steps instead of sloping.
 */
export function chartGeometry(
  series: PricePoint[],
  usualPrice: number | null,
  width: number,
  height: number,
  pad = 6,
): ChartGeometry | null {
  const pts = series.filter((s) => Number.isFinite(Date.parse(s.t)) && s.p > 0);
  if (pts.length < 2) return null;
  const times = pts.map((s) => Date.parse(s.t));
  const prices = pts.map((s) => s.p);
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const lo = Math.min(...prices, usualPrice ?? Infinity);
  const hi = Math.max(...prices, usualPrice ?? -Infinity);
  const span = hi - lo || hi * 0.1 || 1;
  const x = (t: number) => pad + ((t - t0) / (t1 - t0 || 1)) * (width - 2 * pad);
  const y = (p: number) => pad + (1 - (p - lo) / span) * (height - 2 * pad);
  const points = pts.map((s, i) => ({ x: x(times[i]), y: y(s.p), p: s.p, t: s.t }));
  let path = `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    path += ` H${points[i].x.toFixed(1)} V${points[i].y.toFixed(1)}`;
  }
  const minPrice = Math.min(...prices);
  const lowestPoint = points.reduce((best, pt) => (pt.p <= best.p ? pt : best), points[0]);
  return {
    path,
    points,
    minPrice,
    maxPrice: Math.max(...prices),
    lowest: { x: lowestPoint.x, y: lowestPoint.y, p: lowestPoint.p },
    usualY: usualPrice ? y(usualPrice) : null,
  };
}

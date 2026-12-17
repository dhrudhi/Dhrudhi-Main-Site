import type { PublicDeal } from './dealTypes';

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const timestampFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  // Fixed zone so build-time HTML and the browser render the same text (no hydration drift).
  timeZone: 'Asia/Kolkata',
});

export function formatInrPrice(amount: number | null | undefined): string | null {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    return null;
  }
  return Number.isInteger(amount)
    ? inrWholeFormatter.format(amount)
    : inrDecimalFormatter.format(amount);
}

export function getDisplayPrice(deal: Pick<PublicDeal, 'effectivePrice' | 'currentPrice'>): number | null {
  if (typeof deal.effectivePrice === 'number' && Number.isFinite(deal.effectivePrice)) {
    return deal.effectivePrice;
  }
  if (typeof deal.currentPrice === 'number' && Number.isFinite(deal.currentPrice)) {
    return deal.currentPrice;
  }
  return null;
}

export function formatCheckedTimestamp(isoTimestamp: string | null | undefined): string | null {
  if (!isoTimestamp) {
    return null;
  }
  const parsed = Date.parse(isoTimestamp);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return timestampFormatter.format(new Date(parsed));
}

export function getDealDetailHref(dealId: string): string {
  return `/picks/deal/?id=${encodeURIComponent(dealId)}`;
}

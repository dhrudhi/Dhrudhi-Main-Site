import type {
  DealValidationResult,
  PublicDeal,
  PricePoint,
  PriceBadge,
  PriceInsight,
  PublicDealImage,
  RawPublicDealDocument,
} from './dealTypes';

const DOCUMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export function isValidDocumentId(id: unknown): id is string {
  return typeof id === 'string' && DOCUMENT_ID_PATTERN.test(id.trim()) && id === id.trim();
}

export function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return null;
}

function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }
  const ms = Date.parse(value);
  return Number.isFinite(ms);
}

/**
 * Unknown expiry (`null` / `undefined`) is NOT expired per collector contract.
 * A non-null unparseable `expiresAt` is treated as expired/untrusted so stale deals never leak.
 */
export function isDealExpired(expiresAt: unknown, now: Date = new Date()): boolean {
  if (expiresAt === null || expiresAt === undefined) {
    return false;
  }
  if (typeof expiresAt !== 'string' || !expiresAt.trim()) {
    return true;
  }
  const expiresMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresMs)) {
    return true;
  }
  return expiresMs <= now.getTime();
}

function normalizeImageGallery(
  rawGallery: unknown,
  rawPrimaryUrl: unknown,
  fallbackAlt: string,
): PublicDealImage[] {
  const gallery: PublicDealImage[] = [];
  const seenUrls = new Set<string>();

  if (Array.isArray(rawGallery)) {
    for (const item of rawGallery) {
      if (!item || typeof item !== 'object') {
        continue;
      }
      const record = item as { url?: unknown; alt?: unknown };
      if (!isSafeHttpUrl(record.url)) {
        continue;
      }
      const url = record.url.trim();
      if (seenUrls.has(url)) {
        continue;
      }
      seenUrls.add(url);
      gallery.push({
        url,
        alt: asNonEmptyString(record.alt) ?? fallbackAlt,
      });
    }
  }

  if (gallery.length === 0 && isSafeHttpUrl(rawPrimaryUrl)) {
    const primaryUrl = rawPrimaryUrl.trim();
    gallery.push({
      url: primaryUrl,
      alt: fallbackAlt,
    });
  }

  return gallery;
}

/**
 * Validates a raw Firestore document from `publishedDeals` against the Deal Collector contract.
 * Never invents prices/discounts/expiry, never falls back from `affiliateUrl` to `productUrl`,
 * and never allows non-PUBLISHED or expired deals through.
 */
export function validatePublicDealDocument(
  docId: string,
  raw: unknown,
  options: { now?: Date } = {},
): DealValidationResult {
  if (!isValidDocumentId(docId)) {
    return {
      valid: false,
      reason: 'invalid_id',
      message: 'Invalid deal document ID.',
    };
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      valid: false,
      reason: 'malformed',
      message: 'Deal document payload is not an object.',
    };
  }

  const doc = raw as RawPublicDealDocument;

  if (doc.schemaVersion !== 1) {
    return {
      valid: false,
      reason: 'unsupported_schema',
      message: 'Unsupported deal document schemaVersion.',
    };
  }

  if (doc.status === 'EXPIRED') {
    return {
      valid: false,
      reason: 'expired',
      message: 'Deal is marked EXPIRED.',
    };
  }

  if (doc.status !== 'PUBLISHED') {
    return {
      valid: false,
      reason: 'unpublished',
      message: 'Deal is not currently published.',
    };
  }

  const now = options.now ?? new Date();
  if (isDealExpired(doc.expiresAt, now)) {
    return {
      valid: false,
      reason: 'expired',
      message: 'Deal has expired.',
    };
  }

  const title = asNonEmptyString(doc.title);
  const publicationId = asNonEmptyString(doc.publicationId);
  if (!title || !publicationId || !isValidIsoTimestamp(doc.publishedAt)) {
    return {
      valid: false,
      reason: 'malformed',
      message: 'Deal document is missing required title, publicationId, or publishedAt.',
    };
  }

  const dealId = asNullableNumber(doc.dealId);
  const publicationVersion = asNullableNumber(doc.publicationVersion);
  if (dealId === null || publicationVersion === null) {
    return {
      valid: false,
      reason: 'malformed',
      message: 'Deal document is missing required numeric identifiers.',
    };
  }

  // Mandatory safeguard: never substitute productUrl when affiliateUrl is null or invalid.
  const affiliateUrl = isSafeHttpUrl(doc.affiliateUrl) ? doc.affiliateUrl.trim() : null;
  const productUrl = isSafeHttpUrl(doc.productUrl) ? doc.productUrl.trim() : null;

  const imageGallery = normalizeImageGallery(doc.imageGallery, doc.imageUrl, title);
  const hasPermittedImage = imageGallery.length > 0 && doc.imageStatus !== 'MISSING';
  const safeGallery = hasPermittedImage ? imageGallery : [];
  const primaryImageUrl = hasPermittedImage ? safeGallery[0].url : null;

  const deal: PublicDeal = {
    id: docId,
    schemaVersion: 1,
    publicationVersion,
    publicationId,
    dealId,
    slug: asNonEmptyString(doc.slug) ?? `${docId}`,
    title,
    brand: asNonEmptyString(doc.brand),
    marketplace: asNonEmptyString(doc.marketplace),
    category: asNonEmptyString(doc.category),
    dealType: asNonEmptyString(doc.dealType),
    currentPrice: asNullableNumber(doc.currentPrice),
    mrpPrice: asNullableNumber(doc.mrpPrice),
    discountPercent: asNullableNumber(doc.discountPercent),
    effectivePrice: asNullableNumber(doc.effectivePrice),
    couponCode: asNonEmptyString(doc.couponCode),
    offerText: asNonEmptyString(doc.offerText),
    bankOfferText: asNonEmptyString(doc.bankOfferText),
    affiliateUrl,
    productUrl,
    imageUrl: primaryImageUrl,
    imageGallery: safeGallery,
    imageAlt: hasPermittedImage ? (asNonEmptyString(doc.imageAlt) ?? title) : null,
    imageStatus: hasPermittedImage ? 'AVAILABLE' : 'MISSING',
    sourceUpdatedAt: isValidIsoTimestamp(doc.sourceUpdatedAt) ? doc.sourceUpdatedAt : null,
    publishedAt: doc.publishedAt,
    expiresAt: isValidIsoTimestamp(doc.expiresAt) ? doc.expiresAt : null,
    status: 'PUBLISHED',
    updatedAt: isValidIsoTimestamp(doc.updatedAt) ? doc.updatedAt : doc.publishedAt,
    publicUrl: asNonEmptyString(doc.publicUrl) ?? `/picks/deal?id=${encodeURIComponent(docId)}`,
    hasVerifiedAffiliateUrl: affiliateUrl !== null,
    hasPermittedImage,
    linkType: doc.linkType === 'affiliate' || doc.linkType === 'plain' ? doc.linkType : null,
    priceInsight: normalizePriceInsight(doc.priceInsight),
  };

  return { valid: true, deal };
}

const PRICE_BADGES: readonly PriceBadge[] = ['VERIFIED_DROP', 'LOWEST_90D', 'LOWEST_30D', 'NEW_LISTING'];
const MAX_SERIES_POINTS = 90;

function positiveNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

function wholeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

/**
 * Validates the Collector's `priceInsight`. Anything malformed is dropped rather than guessed:
 * an unknown badge becomes null, and NEW_LISTING never carries usual or lowest prices.
 */
export function normalizePriceInsight(raw: unknown): PriceInsight | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const v = raw as Record<string, unknown>;
  const badge = PRICE_BADGES.includes(v.badge as PriceBadge) ? (v.badge as PriceBadge) : null;
  const series: PricePoint[] = Array.isArray(v.series)
    ? (v.series as unknown[])
        .map((pt) => {
          const o = (pt ?? {}) as Record<string, unknown>;
          const p = positiveNumber(o.p);
          return isValidIsoTimestamp(o.t) && p !== null ? { t: o.t as string, p } : null;
        })
        .filter((pt): pt is PricePoint => pt !== null)
        .sort((a, b) => Date.parse(a.t) - Date.parse(b.t))
        .slice(-MAX_SERIES_POINTS)
    : [];
  const newListing = badge === 'NEW_LISTING';
  return {
    badge,
    usualPrice: newListing ? null : positiveNumber(v.usualPrice),
    lowest30d: newListing ? null : positiveNumber(v.lowest30d),
    lowest90d: newListing ? null : positiveNumber(v.lowest90d),
    daysTracked: wholeNumber(v.daysTracked),
    observationCount: wholeNumber(v.observationCount),
    trackingSince: isValidIsoTimestamp(v.trackingSince) ? (v.trackingSince as string) : null,
    lastCheckedAt: isValidIsoTimestamp(v.lastCheckedAt) ? (v.lastCheckedAt as string) : null,
    series,
  };
}

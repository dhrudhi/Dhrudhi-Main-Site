export type PublicDealStatus = 'PUBLISHED' | 'UNPUBLISHED' | 'EXPIRED';

export type PublicDealImageStatus = 'AVAILABLE' | 'MISSING';

export interface PublicDealImage {
  url: string;
  alt: string | null;
}

/**
 * Exact Firestore document schema written by Deal Collector's
 * `build_public_deal_document` and `mark_inactive`.
 */
export interface RawPublicDealDocument {
  schemaVersion?: unknown;
  publicationVersion?: unknown;
  publicationId?: unknown;
  dealId?: unknown;
  slug?: unknown;
  title?: unknown;
  brand?: unknown;
  marketplace?: unknown;
  category?: unknown;
  dealType?: unknown;
  currentPrice?: unknown;
  mrpPrice?: unknown;
  discountPercent?: unknown;
  effectivePrice?: unknown;
  couponCode?: unknown;
  offerText?: unknown;
  bankOfferText?: unknown;
  affiliateUrl?: unknown;
  productUrl?: unknown;
  imageUrl?: unknown;
  imageGallery?: unknown;
  imageAlt?: unknown;
  imageStatus?: unknown;
  sourceUpdatedAt?: unknown;
  publishedAt?: unknown;
  expiresAt?: unknown;
  status?: unknown;
  updatedAt?: unknown;
  publicUrl?: unknown;
  linkType?: unknown;
  finalUrl?: unknown;
  priceInsight?: unknown;
}

/**
 * Validated, read-only public deal consumed by the website UI.
 * `id` is always the Firestore document ID (`doc.id`).
 */
export interface PublicDeal {
  id: string;
  schemaVersion: number;
  publicationVersion: number;
  publicationId: string;
  dealId: number;
  slug: string;
  title: string;
  brand: string | null;
  marketplace: string | null;
  category: string | null;
  dealType: string | null;
  currentPrice: number | null;
  mrpPrice: number | null;
  discountPercent: number | null;
  effectivePrice: number | null;
  couponCode: string | null;
  offerText: string | null;
  bankOfferText: string | null;
  affiliateUrl: string | null;
  productUrl: string | null;
  imageUrl: string | null;
  imageGallery: PublicDealImage[];
  imageAlt: string | null;
  imageStatus: PublicDealImageStatus;
  sourceUpdatedAt: string | null;
  publishedAt: string;
  expiresAt: string | null;
  status: 'PUBLISHED';
  updatedAt: string;
  publicUrl: string;
  hasVerifiedAffiliateUrl: boolean;
  hasPermittedImage: boolean;
  /**
   * Collector link type: 'affiliate' (tagged link) or 'plain' (store link without an
   * affiliate tag). Older documents omit it; they only carried verified affiliate URLs.
   */
  linkType?: 'affiliate' | 'plain' | null;
  /** Collector price history (badge, usual price, lows, chart points). Null when nothing is recorded. */
  priceInsight?: PriceInsight | null;
}

/** Badges the Collector's price-history rules can award (backend/services/price_history/rules.py). */
export type PriceBadge = 'VERIFIED_DROP' | 'LOWEST_90D' | 'LOWEST_30D' | 'NEW_LISTING';

export interface PricePoint {
  /** ISO timestamp the price was seen. */
  t: string;
  /** Price in INR. */
  p: number;
}

/**
 * Price history summary written by the Collector. Every claim in it comes from recorded prices;
 * the site never computes a badge itself. NEW_LISTING always comes with null usual/lowest prices.
 */
export interface PriceInsight {
  badge: PriceBadge | null;
  usualPrice: number | null;
  lowest30d: number | null;
  lowest90d: number | null;
  daysTracked: number;
  observationCount: number;
  trackingSince: string | null;
  lastCheckedAt: string | null;
  series: PricePoint[];
}

export type DealRejectionReason =
  | 'invalid_id'
  | 'malformed'
  | 'unsupported_schema'
  | 'unpublished'
  | 'expired';

export type DealValidationResult =
  | { valid: true; deal: PublicDeal }
  | { valid: false; reason: DealRejectionReason; message: string };

export interface PublishedDealsQueryOptions {
  pageSize?: number;
  cursor?: unknown;
  marketplace?: string;
  category?: string;
}

export type PublishedDealsPageResult =
  | {
      ok: true;
      deals: PublicDeal[];
      nextCursor: unknown | null;
      hasMore: boolean;
      skippedCount: number;
    }
  | {
      ok: false;
      errorCode: 'not_configured' | 'firestore_error';
      message: string;
    };

export type PublishedDealByIdResult =
  | { status: 'found'; deal: PublicDeal }
  | { status: 'not_found' | 'unavailable' | 'expired' | 'invalid' }
  | { status: 'not_configured' | 'error'; message: string };

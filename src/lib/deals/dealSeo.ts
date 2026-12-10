/**
 * Deterministic SEO helpers for the pre-rendered /picks pages.
 * Everything here is a template over collector data: no generated prices, discounts or claims.
 */
import { DEAL_GROUPS, groupForCategory, type DealGroup } from './dealGroups';
import { formatInrPrice, getDisplayPrice } from './dealFormatters';
import type { PublicDeal } from './dealTypes';

export const SITE_URL = 'https://dhrudhi.in';
export const PICKS_URL = `${SITE_URL}/picks/`;
export const PICKS_DEFAULT_OG_IMAGE = `${SITE_URL}/images/swara-hero.jpg`;
/** Category and store pages are indexed only from this many live deals. */
export const MIN_DEALS_FOR_INDEXED_LIST = 5;
/** Gone deals keep a "No longer available" page this long, then drop out of the build. */
export const GONE_RETENTION_DAYS = 30;

const SLUG_MAX_CHARS = 48;
const SLUG_MAX_WORDS = 7;

/** Lower-case ASCII slug. NFKD folds styled Unicode (e.g. mathematical bold letters) to plain letters. */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Short, human slug from a product title: drops leading "75% off:" style prefixes, keeps the first few words. */
export function shortTitleSlug(title: string): string {
  const cleaned = title.replace(/^\s*[^A-Za-z0-9]*\s*\d{1,3}\s*%\s*off\s*[:\-–|]?\s*/i, '');
  const words = slugify(cleaned).split('-').filter(Boolean);
  const kept: string[] = [];
  for (const word of words) {
    const next = [...kept, word].join('-');
    if (kept.length >= SLUG_MAX_WORDS || next.length > SLUG_MAX_CHARS) break;
    kept.push(word);
  }
  return kept.join('-') || 'deal';
}

/** Public path for a deal page: /picks/deal/<slug>-<collector deal id>/ */
export function buildDealPath(deal: Pick<PublicDeal, 'title' | 'dealId'>): string {
  return `/picks/deal/${shortTitleSlug(deal.title)}-${deal.dealId}/`;
}

export function slugFromDealPath(dealPath: string): string {
  return dealPath.replace(/^\/picks\/deal\//, '').replace(/\/$/, '');
}

export function absoluteUrl(pathname: string): string {
  return `${SITE_URL}${pathname}`;
}

// ---------- category groups and stores ----------

const GROUP_SLUGS: Record<DealGroup, string> = {
  Electronics: 'electronics',
  Fashion: 'fashion',
  Footwear: 'footwear',
  'Home & Kitchen': 'home-kitchen',
  Kids: 'kids',
  More: 'more',
};

const GROUP_LABELS: Record<DealGroup, string> = {
  Electronics: 'Electronics',
  Fashion: 'Fashion',
  Footwear: 'Footwear',
  'Home & Kitchen': 'Home & Kitchen',
  Kids: 'Kids',
  More: 'Everyday Essentials & More',
};

export function groupSlug(group: DealGroup): string {
  return GROUP_SLUGS[group];
}

export function groupLabel(group: DealGroup): string {
  return GROUP_LABELS[group];
}

export function groupFromSlug(slug: string): DealGroup | null {
  return DEAL_GROUPS.find((g) => GROUP_SLUGS[g] === slug) ?? null;
}

export function dealGroup(deal: Pick<PublicDeal, 'category'>): DealGroup {
  return groupForCategory(deal.category);
}

export function categoryPath(group: DealGroup): string {
  return `/picks/category/${groupSlug(group)}/`;
}

export function storeSlug(marketplace: string): string {
  return slugify(marketplace);
}

export function storePath(marketplace: string): string {
  return `/picks/store/${storeSlug(marketplace)}/`;
}

// ---------- prices ----------

/** Discount shown to visitors: the collector's value, else arithmetic from MRP and price. Never invented. */
export function dealDiscountPercent(deal: Pick<PublicDeal, 'discountPercent' | 'mrpPrice' | 'currentPrice' | 'effectivePrice'>): number | null {
  if (typeof deal.discountPercent === 'number' && Number.isFinite(deal.discountPercent) && deal.discountPercent > 0) {
    return Math.round(deal.discountPercent);
  }
  const price = getDisplayPrice(deal);
  if (price !== null && typeof deal.mrpPrice === 'number' && deal.mrpPrice > price && deal.mrpPrice > 0) {
    const pct = Math.round(((deal.mrpPrice - price) / deal.mrpPrice) * 100);
    return pct > 0 ? pct : null;
  }
  return null;
}

export function dealMrp(deal: Pick<PublicDeal, 'mrpPrice' | 'currentPrice' | 'effectivePrice'>): number | null {
  const price = getDisplayPrice(deal);
  return typeof deal.mrpPrice === 'number' && price !== null && deal.mrpPrice > price ? deal.mrpPrice : null;
}

/** When the price was last checked: the collector's source timestamp, else publication time. */
export function dealCheckedAt(deal: Pick<PublicDeal, 'sourceUpdatedAt' | 'publishedAt'>): string {
  return deal.sourceUpdatedAt ?? deal.publishedAt;
}

const istFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
});

const istDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
});

export function formatIst(iso: string): string {
  return `${istFormatter.format(new Date(iso))} IST`;
}

export function formatIstDate(iso: string): string {
  return istDateFormatter.format(new Date(iso));
}

// ---------- link attributes ----------

/** rel for the outbound store button: "sponsored" only for affiliate links. */
export function outboundRel(deal: Pick<PublicDeal, 'linkType' | 'hasVerifiedAffiliateUrl'>): string {
  if (deal.linkType === 'plain') return 'noopener';
  if (deal.linkType === 'affiliate') return 'sponsored noopener';
  // Older documents have no linkType; they were only published with verified affiliate URLs.
  return deal.hasVerifiedAffiliateUrl ? 'sponsored noopener' : 'noopener';
}

export function isAffiliateLink(deal: Pick<PublicDeal, 'linkType' | 'hasVerifiedAffiliateUrl'>): boolean {
  return outboundRel(deal).includes('sponsored');
}

// ---------- titles and descriptions ----------

export function truncateWords(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxChars * 0.5 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:|\-–]+$/, '')}…`;
}

export function dealPageTitle(deal: PublicDeal, gone = false): string {
  const name = truncateWords(deal.title, 58);
  if (gone) return `${name} (no longer available) | Dhrudhi Picks`;
  const price = formatInrPrice(getDisplayPrice(deal));
  const store = deal.marketplace?.trim();
  const priceStore = [price ? `at ${price}` : null, store ? `on ${store}` : null].filter(Boolean).join(' ');
  return `${name}${priceStore ? ` ${priceStore}` : ''} | Dhrudhi Picks`;
}

export function dealMetaDescription(deal: PublicDeal, gone = false): string {
  const name = truncateWords(deal.title, 80);
  const checked = formatIstDate(dealCheckedAt(deal));
  if (gone) {
    return `${name} is no longer available on Dhrudhi Picks. See similar live deals, checked and listed with the store's own price.`;
  }
  const price = formatInrPrice(getDisplayPrice(deal));
  const mrp = formatInrPrice(dealMrp(deal));
  const pct = dealDiscountPercent(deal);
  const store = deal.marketplace?.trim();
  const parts = [
    `${name}${price ? ` for ${price}` : ''}${store ? ` on ${store}` : ''}`,
    mrp ? ` (MRP ${mrp}${pct ? `, ${pct}% off` : ''})` : '',
    `. Price last checked ${checked}; it may change.`,
  ];
  return parts.join('');
}

/** Makes titles unique across pages: a repeated title gets the collector deal number appended. */
export function uniqueTitles<T>(items: T[], titleOf: (item: T) => string, idOf: (item: T) => string | number): Map<T, string> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const t = titleOf(item);
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const result = new Map<T, string>();
  for (const item of items) {
    const t = titleOf(item);
    result.set(item, (counts.get(t) ?? 0) > 1 ? t.replace(/ \| Dhrudhi Picks$/, ` · Deal ${idOf(item)} | Dhrudhi Picks`) : t);
  }
  return result;
}

export function listIntro(kind: 'category' | 'store', name: string, count: number, checkedIso: string | null): string {
  const checked = checkedIso ? ` Prices were last checked ${formatIst(checkedIso)}.` : '';
  const what = kind === 'category' ? `${name} deals` : `deals on ${name}`;
  return `${count} current ${what}, picked by Dhrudhi from Indian stores.${checked} Each card shows the price and MRP the store listed when we checked; prices change often, so confirm on the store before you buy.`;
}

// ---------- structured data ----------

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productJsonLd(deal: PublicDeal, pagePath: string) {
  const price = getDisplayPrice(deal);
  if (price === null) return null;
  const offer: Record<string, unknown> = {
    '@type': 'Offer',
    url: absoluteUrl(pagePath),
    price: price.toFixed(2),
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
  };
  if (deal.expiresAt) offer.priceValidUntil = deal.expiresAt.slice(0, 10);
  if (deal.marketplace) offer.seller = { '@type': 'Organization', name: deal.marketplace };

  const product: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: deal.title,
    description: dealMetaDescription(deal),
    url: absoluteUrl(pagePath),
    category: deal.category ?? undefined,
    offers: offer,
  };
  if (deal.hasPermittedImage && deal.imageUrl) product.image = [deal.imageUrl];
  return product;
}

/** Serialises JSON-LD for a <script> tag without allowing "</script>" breakouts. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// ---------- indexing ----------

/** Global switch: NEXT_PUBLIC_PICKS_NOINDEX defaults to true until the owner turns indexing on. */
export function isPicksNoindex(): boolean {
  return process.env.NEXT_PUBLIC_PICKS_NOINDEX !== 'false';
}

/** robots metadata for a /picks page. Thin or expired pages are noindex but still followed. */
export function picksRobots(indexable: boolean): { index: boolean; follow: boolean } | undefined {
  if (isPicksNoindex()) return { index: false, follow: false };
  return indexable ? undefined : { index: false, follow: true };
}

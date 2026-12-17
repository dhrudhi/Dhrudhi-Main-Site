import { describe, expect, it } from 'vitest';
import type { PublicDeal } from '../dealTypes';
import {
  buildDealPath,
  dealDiscountPercent,
  dealMetaDescription,
  dealPageTitle,
  formatIst,
  jsonLdString,
  outboundRel,
  productJsonLd,
  shortTitleSlug,
  uniqueTitles,
} from '../dealSeo';

function deal(overrides: Partial<PublicDeal> = {}): PublicDeal {
  return {
    id: 'doc-1',
    schemaVersion: 1,
    publicationVersion: 1,
    publicationId: 'pub-1',
    dealId: 303,
    slug: 'x',
    title: 'Red Tape Men Solid Slip-Resistance Sneakers',
    brand: null,
    marketplace: 'Myntra',
    category: 'Footwear',
    dealType: 'PRODUCT_DEAL',
    currentPrice: 1159,
    mrpPrice: 2899,
    discountPercent: null,
    effectivePrice: null,
    couponCode: null,
    offerText: null,
    bankOfferText: null,
    affiliateUrl: 'https://www.myntra.com/24509492',
    productUrl: null,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/x/o/a.webp?alt=media',
    imageGallery: [],
    imageAlt: 'Red Tape sneakers',
    imageStatus: 'AVAILABLE',
    sourceUpdatedAt: '2026-12-10T16:48:26.659Z',
    publishedAt: '2026-12-10T16:48:30.183Z',
    expiresAt: null,
    status: 'PUBLISHED',
    updatedAt: '2026-12-10T16:48:30.183Z',
    publicUrl: 'https://dhrudhi.in/picks/deal/?id=doc-1',
    hasVerifiedAffiliateUrl: true,
    hasPermittedImage: true,
    linkType: 'plain',
    ...overrides,
  };
}

describe('slugs', () => {
  it('builds short, human slugs ending in the collector deal id', () => {
    expect(buildDealPath(deal())).toBe('/picks/deal/red-tape-men-solid-slip-resistance-sneakers-303/');
    expect(shortTitleSlug('75% Off : Lifelong Triply 3-piece cookware Set | Kadai, Frypan & Saucepan')).toBe(
      'lifelong-triply-3-piece-cookware-set-kadai',
    );
    expect(shortTitleSlug('Kandid Multi-Purpose 𝗞𝗘𝗬𝗟𝗘𝗦𝗦 Helmet Lock')).toBe('kandid-multi-purpose-keyless-helmet-lock');
    expect(shortTitleSlug("🚨 Grab this before it's gone!")).toBe('grab-this-before-its-gone');
    expect(shortTitleSlug('🔥🔥')).toBe('deal');
  });
});

describe('prices and text', () => {
  it('uses the collector discount, else arithmetic from MRP, never invents one', () => {
    expect(dealDiscountPercent(deal({ discountPercent: 40 }))).toBe(40);
    expect(dealDiscountPercent(deal())).toBe(60);
    expect(dealDiscountPercent(deal({ mrpPrice: null }))).toBeNull();
    expect(dealDiscountPercent(deal({ mrpPrice: 1000 }))).toBeNull();
  });

  it('formats times in IST', () => {
    expect(formatIst('2026-12-10T16:48:26.659Z')).toBe('10 Dec 2026, 10:18 pm IST');
  });

  it('builds titles and descriptions from data only', () => {
    expect(dealPageTitle(deal())).toBe('Red Tape Men Solid Slip-Resistance Sneakers at ₹1,159 on Myntra | Dhrudhi Picks');
    expect(dealMetaDescription(deal())).toBe(
      'Red Tape Men Solid Slip-Resistance Sneakers for ₹1,159 on Myntra (MRP ₹2,899, 60% off). Price last checked 10 Dec 2026; it may change.',
    );
    expect(dealPageTitle(deal(), true)).toContain('(no longer available)');
    expect(dealMetaDescription(deal(), true)).not.toContain('₹');
  });

  it('makes repeated titles unique', () => {
    const a = { t: 'Grab it | Dhrudhi Picks', id: 1 };
    const b = { t: 'Grab it | Dhrudhi Picks', id: 2 };
    const c = { t: 'Other | Dhrudhi Picks', id: 3 };
    const m = uniqueTitles([a, b, c], (x) => x.t, (x) => x.id);
    expect(m.get(a)).toBe('Grab it · Deal 1 | Dhrudhi Picks');
    expect(m.get(b)).toBe('Grab it · Deal 2 | Dhrudhi Picks');
    expect(m.get(c)).toBe('Other | Dhrudhi Picks');
  });
});

describe('outbound rel', () => {
  it('is sponsored only for affiliate links', () => {
    expect(outboundRel(deal({ linkType: 'plain' }))).toBe('noopener');
    expect(outboundRel(deal({ linkType: 'affiliate' }))).toBe('sponsored noopener');
    expect(outboundRel(deal({ linkType: null }))).toBe('sponsored noopener');
  });
});

describe('Product JSON-LD', () => {
  it('has the required Offer fields and no ratings', () => {
    const ld = productJsonLd(deal({ expiresAt: '2026-12-20T00:00:00.000Z' }), '/picks/deal/x-303/') as Record<string, unknown>;
    expect(ld['@type']).toBe('Product');
    expect(ld.offers).toMatchObject({
      '@type': 'Offer',
      price: '1159.00',
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: 'https://dhrudhi.in/picks/deal/x-303/',
      priceValidUntil: '2026-12-20',
    });
    expect(ld).not.toHaveProperty('aggregateRating');
    expect(ld).not.toHaveProperty('review');
  });

  it('is omitted when there is no price', () => {
    expect(productJsonLd(deal({ currentPrice: null }), '/x/')).toBeNull();
  });

  it('cannot break out of the script tag', () => {
    expect(jsonLdString({ name: '</script><b>' })).not.toContain('</script>');
  });
});

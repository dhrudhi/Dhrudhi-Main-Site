import { describe, expect, it, vi } from 'vitest';
import {
  formatCheckedTimestamp,
  formatInrPrice,
  getDealDetailHref,
  getDisplayPrice,
} from '../dealFormatters';
import { loadDealsBatch, mergeDealsWithoutDuplicates } from '../dealPagination';
import type { DealFirestoreAdapter, RawDealSnapshot } from '../dealRepository';
import type { PublicDeal, RawPublicDealDocument } from '../dealTypes';

const NOW = new Date('2026-12-08T12:00:00.000Z');

function makeRawDoc(overrides: Partial<RawPublicDealDocument> = {}): RawPublicDealDocument {
  return {
    schemaVersion: 1,
    publicationVersion: 1,
    publicationId: 'pub-1',
    dealId: 101,
    slug: 'deal-101',
    title: 'Sample Deal',
    marketplace: 'Amazon',
    category: 'Electronics',
    currentPrice: 1299,
    mrpPrice: 2499,
    discountPercent: 48,
    affiliateUrl: 'https://www.amazon.in/dp/B000000001?tag=dhrudhi-21',
    productUrl: 'https://www.amazon.in/dp/B000000001',
    imageUrl: 'https://storage.googleapis.com/demo-bucket/deal-images/00/a.webp',
    imageGallery: [{ url: 'https://storage.googleapis.com/demo-bucket/deal-images/00/a.webp', alt: 'Sample' }],
    imageAlt: 'Sample',
    imageStatus: 'AVAILABLE',
    publishedAt: '2026-12-08T10:00:00.000Z',
    expiresAt: null,
    status: 'PUBLISHED',
    updatedAt: '2026-12-08T10:00:00.000Z',
    publicUrl: 'https://dhrudhi.in/picks/deal?id=pub-1',
    ...overrides,
  };
}

function makeSnap(id: string, data: unknown): RawDealSnapshot {
  return { id, exists: true, data, cursor: { id } };
}

describe('dealFormatters', () => {
  it('formats INR prices cleanly and returns null for missing/invalid amounts', () => {
    expect(formatInrPrice(1499)).toContain('1,499');
    expect(formatInrPrice(null)).toBeNull();
    expect(formatInrPrice(-10)).toBeNull();
  });

  it('prefers effectivePrice when present and falls back to currentPrice', () => {
    expect(getDisplayPrice({ effectivePrice: 999, currentPrice: 1299 })).toBe(999);
    expect(getDisplayPrice({ effectivePrice: null, currentPrice: 1299 })).toBe(1299);
    expect(getDisplayPrice({ effectivePrice: null, currentPrice: null })).toBeNull();
  });

  it('formats valid ISO timestamps and builds static-compatible detail hrefs', () => {
    expect(formatCheckedTimestamp('2026-12-08T10:00:00.000Z')).not.toBeNull();
    expect(formatCheckedTimestamp(null)).toBeNull();
    expect(getDealDetailHref('doc-uuid-123')).toBe('/picks/deal/?id=doc-uuid-123');
  });
});

describe('dealPagination', () => {
  it('advances cursor past a page where all deals were expired/malformed without skipping later valid deals', async () => {
    const queryMock = vi
      .fn()
      // Page 1: 2 expired deals + 1 extra -> hasMore = true, valid deals = 0
      .mockResolvedValueOnce([
        makeSnap('exp-1', makeRawDoc({ expiresAt: '2026-12-08T01:00:00.000Z' })),
        makeSnap('exp-2', makeRawDoc({ expiresAt: '2026-12-08T02:00:00.000Z' })),
        makeSnap('valid-1', makeRawDoc({ title: 'Valid Next Page Deal' })),
      ])
      // Page 2: starts after exp-2, returns valid-1
      .mockResolvedValueOnce([
        makeSnap('valid-1', makeRawDoc({ title: 'Valid Next Page Deal' })),
      ]);

    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: queryMock,
      getDealById: vi.fn(),
    };

    const res = await loadDealsBatch({ pageSize: 2 }, adapter, NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(queryMock).toHaveBeenCalledTimes(2);
    expect(queryMock).toHaveBeenNthCalledWith(2, expect.objectContaining({ cursor: { id: 'exp-2' } }));
    expect(res.deals).toHaveLength(1);
    expect(res.deals[0].id).toBe('valid-1');
    expect(res.skippedCount).toBe(2);
    expect(res.hasMore).toBe(false);
  });

  it('merges pages without duplicate deal IDs', () => {
    const d1 = { id: 'a' } as PublicDeal;
    const d2 = { id: 'b' } as PublicDeal;
    const d2Dup = { id: 'b' } as PublicDeal;
    const d3 = { id: 'c' } as PublicDeal;

    expect(mergeDealsWithoutDuplicates([d1, d2], [d2Dup, d3]).map((d) => d.id)).toEqual(['a', 'b', 'c']);
  });
});

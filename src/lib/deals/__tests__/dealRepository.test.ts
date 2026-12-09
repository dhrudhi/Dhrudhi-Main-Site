import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_DEALS_PAGE_SIZE,
  MAX_DEALS_PAGE_SIZE,
  fetchPublishedDealById,
  fetchPublishedDealsPage,
  type DealFirestoreAdapter,
  type RawDealSnapshot,
} from '../dealRepository';
import type { RawPublicDealDocument } from '../dealTypes';

const NOW = new Date('2026-12-08T12:00:00.000Z');

function makeDoc(overrides: Partial<RawPublicDealDocument> = {}): RawPublicDealDocument {
  return {
    schemaVersion: 1,
    publicationVersion: 1,
    publicationId: 'pub-1',
    dealId: 101,
    slug: 'sample-deal-101',
    title: 'Sample Deal',
    marketplace: 'Amazon',
    category: 'Electronics',
    currentPrice: 999,
    mrpPrice: 1999,
    discountPercent: 50,
    affiliateUrl: 'https://www.amazon.in/dp/B000000001?tag=dhrudhi-21',
    productUrl: 'https://www.amazon.in/dp/B000000001',
    imageUrl: 'https://storage.googleapis.com/demo-bucket/deal-images/00/item.webp',
    imageGallery: [
      { url: 'https://storage.googleapis.com/demo-bucket/deal-images/00/item.webp', alt: 'Sample Deal' },
    ],
    imageAlt: 'Sample Deal',
    imageStatus: 'AVAILABLE',
    publishedAt: '2026-12-08T11:00:00.000Z',
    expiresAt: null,
    status: 'PUBLISHED',
    updatedAt: '2026-12-08T11:00:00.000Z',
    publicUrl: 'https://dhrudhi.in/picks/deal?id=pub-1',
    ...overrides,
  };
}

function makeSnap(id: string, data: unknown): RawDealSnapshot {
  return {
    id,
    exists: data !== null,
    data,
    cursor: { docId: id },
  };
}

describe('fetchPublishedDealsPage', () => {
  it('returns not_configured when Firebase is not configured', async () => {
    const adapter: DealFirestoreAdapter = {
      isConfigured: () => false,
      queryPublishedDeals: vi.fn(),
      getDealById: vi.fn(),
    };

    const res = await fetchPublishedDealsPage({}, adapter, NOW);
    expect(res).toEqual({
      ok: false,
      errorCode: 'not_configured',
      message: 'Deals service is not configured yet.',
    });
    expect(adapter.queryPublishedDeals).not.toHaveBeenCalled();
  });

  it('bounds pageSize and paginates with cursor while skipping invalid/expired docs', async () => {
    const queryMock = vi.fn(async () => [
      makeSnap('doc-1', makeDoc({ title: 'Deal 1' })),
      makeSnap('doc-2', makeDoc({ title: 'Expired Deal', expiresAt: '2026-12-08T01:00:00.000Z' })),
      makeSnap('doc-3', makeDoc({ title: 'Deal 3 (extra)' })),
    ]);

    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: queryMock,
      getDealById: vi.fn(),
    };

    const res = await fetchPublishedDealsPage(
      { pageSize: 2, cursor: 'prev-cursor', marketplace: 'Amazon', category: 'Electronics' },
      adapter,
      NOW,
    );

    expect(queryMock).toHaveBeenCalledWith({
      limitCount: 3,
      cursor: 'prev-cursor',
      marketplace: 'Amazon',
      category: 'Electronics',
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.deals).toHaveLength(1);
    expect(res.deals[0].id).toBe('doc-1');
    expect(res.skippedCount).toBe(1);
    expect(res.hasMore).toBe(true);
    expect(res.nextCursor).toEqual({ docId: 'doc-2' });
  });

  it('clamps oversized pageSize to MAX_DEALS_PAGE_SIZE and defaults invalid pageSize', async () => {
    const queryMock = vi.fn(async () => []);
    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: queryMock,
      getDealById: vi.fn(),
    };

    await fetchPublishedDealsPage({ pageSize: 999 }, adapter, NOW);
    expect(queryMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ limitCount: MAX_DEALS_PAGE_SIZE + 1 }),
    );

    await fetchPublishedDealsPage({ pageSize: -5 }, adapter, NOW);
    expect(queryMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ limitCount: DEFAULT_DEALS_PAGE_SIZE + 1 }),
    );
  });

  it('handles Firestore query errors gracefully', async () => {
    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi.fn(async () => {
        throw new Error('Missing Firestore index');
      }),
      getDealById: vi.fn(),
    };

    const res = await fetchPublishedDealsPage({}, adapter, NOW);
    expect(res).toEqual({
      ok: false,
      errorCode: 'firestore_error',
      message: 'Missing Firestore index',
    });
  });
});

describe('fetchPublishedDealById', () => {
  it('rejects invalid document IDs before querying Firestore', async () => {
    const getDealById = vi.fn();
    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi.fn(),
      getDealById,
    };

    const res = await fetchPublishedDealById('../bad-id', adapter, NOW);
    expect(res).toEqual({ status: 'invalid' });
    expect(getDealById).not.toHaveBeenCalled();
  });

  it('returns not_found, unavailable, expired, and found states accurately', async () => {
    const map = new Map<string, RawDealSnapshot>([
      ['missing-id', { id: 'missing-id', exists: false, data: null, cursor: null }],
      ['unpub-id', makeSnap('unpub-id', makeDoc({ status: 'UNPUBLISHED' }))],
      ['exp-status-id', makeSnap('exp-status-id', makeDoc({ status: 'EXPIRED' }))],
      ['exp-id', makeSnap('exp-id', makeDoc({ expiresAt: '2026-12-08T10:00:00.000Z' }))],
      ['ok-id', makeSnap('ok-id', makeDoc({ affiliateUrl: null }))],
    ]);

    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi.fn(),
      getDealById: async (id) => map.get(id) ?? { id, exists: false, data: null, cursor: null },
    };

    expect(await fetchPublishedDealById('missing-id', adapter, NOW)).toEqual({ status: 'not_found' });
    expect(await fetchPublishedDealById('unpub-id', adapter, NOW)).toEqual({ status: 'unavailable' });
    expect(await fetchPublishedDealById('exp-status-id', adapter, NOW)).toEqual({ status: 'unavailable' });
    expect(await fetchPublishedDealById('exp-id', adapter, NOW)).toEqual({ status: 'expired' });

    const found = await fetchPublishedDealById('ok-id', adapter, NOW);
    expect(found.status).toBe('found');
    if (found.status === 'found') {
      expect(found.deal.id).toBe('ok-id');
      expect(found.deal.affiliateUrl).toBeNull();
      expect(found.deal.hasVerifiedAffiliateUrl).toBe(false);
    }
  });

  it('maps Firestore permission-denied to unavailable without exposing details', async () => {
    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi.fn(),
      getDealById: async () => {
        throw Object.assign(new Error('Missing or insufficient permissions.'), {
          code: 'permission-denied',
        });
      },
    };

    expect(await fetchPublishedDealById('unpub-or-exp-id', adapter, NOW)).toEqual({
      status: 'unavailable',
    });
  });

  it('returns sanitized error state when Firestore getDoc throws a network/unavailable error', async () => {
    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi.fn(),
      getDealById: async () => {
        throw Object.assign(new Error('Failed to get document because the client is offline.'), {
          code: 'unavailable',
        });
      },
    };

    expect(await fetchPublishedDealById('ok-id', adapter, NOW)).toEqual({
      status: 'error',
      message: 'Unable to load deal details.',
    });
  });
});

// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DealFirestoreAdapter, RawDealSnapshot } from '@/lib/deals/dealRepository';
import type { RawPublicDealDocument } from '@/lib/deals/dealTypes';
import PicksCatalog from '../PicksCatalog';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  cleanup();
});

function makeRawDeal(id: string, overrides: Partial<RawPublicDealDocument> = {}): RawPublicDealDocument {
  return {
    schemaVersion: 1,
    publicationVersion: 1,
    publicationId: `pub-${id}`,
    dealId: 100,
    slug: `deal-${id}`,
    title: `Deal ${id}`,
    brand: 'BrandX',
    marketplace: 'Amazon',
    category: 'Electronics',
    dealType: 'PRICE_DROP',
    currentPrice: 1499,
    mrpPrice: 2999,
    discountPercent: 50,
    effectivePrice: null,
    couponCode: null,
    offerText: null,
    bankOfferText: null,
    affiliateUrl: `https://www.amazon.in/dp/${id}?tag=dhrudhi-21`,
    productUrl: `https://www.amazon.in/dp/${id}`,
    imageUrl: `https://storage.googleapis.com/demo-bucket/deal-images/ab/${id}.webp`,
    imageGallery: [{ url: `https://storage.googleapis.com/demo-bucket/deal-images/ab/${id}.webp`, alt: id }],
    imageAlt: `Deal ${id}`,
    imageStatus: 'AVAILABLE',
    sourceUpdatedAt: '2026-12-08T10:00:00.000Z',
    publishedAt: '2026-12-08T10:00:00.000Z',
    expiresAt: null,
    status: 'PUBLISHED',
    updatedAt: '2026-12-08T10:00:00.000Z',
    publicUrl: `https://dhrudhi.in/picks/deal?id=${id}`,
    ...overrides,
  };
}

function makeSnap(id: string, data: RawPublicDealDocument): RawDealSnapshot {
  return { id, exists: true, data, cursor: { id } };
}

describe('PicksCatalog', () => {
  it('5 & 6 & 7. renders valid deals, excludes expired deals, and filters by marketplace and category', async () => {
    const allSnaps = [
      makeSnap('doc-amz-elec', makeRawDeal('doc-amz-elec', { title: 'Amazon Echo', marketplace: 'Amazon', category: 'Electronics' })),
      makeSnap('doc-flp-home', makeRawDeal('doc-flp-home', { title: 'Flipkart Kettle', marketplace: 'Flipkart', category: 'Home' })),
      makeSnap('doc-expired', makeRawDeal('doc-expired', { title: 'Expired Item', expiresAt: '2020-01-01T00:00:00.000Z' })),
    ];

    const queryPublishedDeals = vi.fn(async ({ marketplace, category }: { marketplace?: string; category?: string }) => {
      return allSnaps.filter((s) => {
        const d = s.data as RawPublicDealDocument;
        if (marketplace && d.marketplace !== marketplace) return false;
        if (category && d.category !== category) return false;
        return true;
      });
    });

    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals,
      getDealById: vi.fn(),
    };

    render(<PicksCatalog adapter={adapter} />);

    await waitFor(() => {
      expect(screen.getByText('Amazon Echo')).toBeInTheDocument();
    });
    expect(screen.getByText('Flipkart Kettle')).toBeInTheDocument();
    expect(screen.queryByText('Expired Item')).not.toBeInTheDocument();
    expect(screen.getByRole('note', { name: 'Affiliate disclosure' })).toBeInTheDocument();

    // Filter by marketplace = Flipkart
    fireEvent.change(screen.getByLabelText('Filter by marketplace'), { target: { value: 'Flipkart' } });
    await waitFor(() => {
      expect(screen.queryByText('Amazon Echo')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Flipkart Kettle')).toBeInTheDocument();

    // Clear and filter by category = Electronics
    const clearButtons = screen.getAllByRole('button', { name: 'Clear filters' });
    expect(clearButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(clearButtons[clearButtons.length - 1]);
    await waitFor(() => {
      expect(screen.getByText('Amazon Echo')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'Electronics' } });
    await waitFor(() => {
      expect(screen.queryByText('Flipkart Kettle')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Amazon Echo')).toBeInTheDocument();
  });

  it('8 & 9. renders empty collection state and filter no-results state with Clear filters', async () => {
    const emptyAdapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi.fn(async () => []),
      getDealById: vi.fn(),
    };

    render(<PicksCatalog adapter={emptyAdapter} />);
    await waitFor(() => {
      expect(screen.getByText('No published deals right now')).toBeInTheDocument();
    });
    cleanup();

    // Now test no-results state when filter yields empty
    const filterAdapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: vi
        .fn()
        .mockResolvedValueOnce([
          makeSnap('doc-1', makeRawDeal('doc-1', { title: 'Deal One', marketplace: 'Amazon', category: 'Electronics' })),
          makeSnap('doc-2', makeRawDeal('doc-2', { title: 'Deal Two', marketplace: 'Flipkart', category: 'Home' })),
        ])
        .mockResolvedValueOnce([]) // Flipkart + Electronics -> empty
        .mockResolvedValueOnce([
          makeSnap('doc-1', makeRawDeal('doc-1', { title: 'Deal One', marketplace: 'Amazon', category: 'Electronics' })),
          makeSnap('doc-2', makeRawDeal('doc-2', { title: 'Deal Two', marketplace: 'Flipkart', category: 'Home' })),
        ]),
      getDealById: vi.fn(),
    };

    render(<PicksCatalog adapter={filterAdapter} />);
    await waitFor(() => {
      expect(screen.getByText('Deal One')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Filter by marketplace'), { target: { value: 'Flipkart' } });
    await waitFor(() => {
      expect(screen.getByText('No matching deals found')).toBeInTheDocument();
    });

    const clearButtons = screen.getAllByRole('button', { name: 'Clear filters' });
    expect(clearButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(clearButtons[clearButtons.length - 1]);
    await waitFor(() => {
      expect(screen.getByText('Deal One')).toBeInTheDocument();
    });
  });

  it('10 & 11. renders Firebase unconfigured state and Firestore failure with working retry', async () => {
    const unconfiguredAdapter: DealFirestoreAdapter = {
      isConfigured: () => false,
      queryPublishedDeals: vi.fn(),
      getDealById: vi.fn(),
    };

    render(<PicksCatalog adapter={unconfiguredAdapter} />);
    await waitFor(() => {
      expect(screen.getByText('Deals are being updated, check back soon')).toBeInTheDocument();
    });
    cleanup();

    const failThenSucceed = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network offline'))
      .mockResolvedValueOnce([makeSnap('doc-ok', makeRawDeal('doc-ok', { title: 'Recovered Deal' }))]);

    const retryAdapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: failThenSucceed,
      getDealById: vi.fn(),
    };

    render(<PicksCatalog adapter={retryAdapter} />);
    await waitFor(() => {
      expect(screen.getByText('Unable to load deals right now')).toBeInTheDocument();
    });
    expect(screen.getByText('Network offline')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    await waitFor(() => {
      expect(screen.getByText('Recovered Deal')).toBeInTheDocument();
    });
  });

  it('12, 13 & 14. handles Load More loading/error states, deduplication, and cursor advancement past expired-only batches', async () => {
    // 20 valid items for page 1 + 1 extra -> hasMore = true
    const page1Snaps = Array.from({ length: 21 }, (_, i) =>
      makeSnap(`p1-${i}`, makeRawDeal(`p1-${i}`, { title: `Page1 Deal ${i}` })),
    );
    // Page 2: 20 expired items + 1 extra -> loadDealsBatch skips past it using cursor p2-19!
    const page2ExpiredSnaps = Array.from({ length: 21 }, (_, i) =>
      makeSnap(`p2-${i}`, makeRawDeal(`p2-${i}`, { title: `Expired ${i}`, expiresAt: '2020-01-01T00:00:00.000Z' })),
    );
    // Page 3: duplicate of p1-0 + new valid deal p3-0
    const page3Snaps = [
      makeSnap('p1-0', makeRawDeal('p1-0', { title: 'Page1 Deal 0' })),
      makeSnap('p3-0', makeRawDeal('p3-0', { title: 'Page3 Valid Deal' })),
    ];

    let resolvePage2!: (v: RawDealSnapshot[]) => void;
    const page2Promise = new Promise<RawDealSnapshot[]>((resolve) => {
      resolvePage2 = resolve;
    });

    const queryMock = vi
      .fn()
      .mockResolvedValueOnce(page1Snaps)
      .mockRejectedValueOnce(new Error('Transient load more error'))
      .mockImplementationOnce(() => page2Promise)
      .mockResolvedValueOnce(page3Snaps);

    const adapter: DealFirestoreAdapter = {
      isConfigured: () => true,
      queryPublishedDeals: queryMock,
      getDealById: vi.fn(),
    };

    render(<PicksCatalog adapter={adapter} />);

    await waitFor(() => {
      expect(screen.getByText('Page1 Deal 0')).toBeInTheDocument();
    });

    const loadMoreBtn = screen.getByRole('button', { name: 'Load More Deals' });

    // First Load More fails -> shows inline error, button remains usable
    fireEvent.click(loadMoreBtn);
    await waitFor(() => {
      expect(screen.getByText(/Transient load more error/)).toBeInTheDocument();
    });

    // Second Load More -> enters loading state, then skips expired page2 and loads page3 without duplicates
    fireEvent.click(screen.getByRole('button', { name: 'Load More Deals' }));
    await waitFor(() => {
      expect(screen.getByText('Loading more deals...')).toBeInTheDocument();
    });

    resolvePage2(page2ExpiredSnaps);

    await waitFor(() => {
      expect(screen.getByText('Page3 Valid Deal')).toBeInTheDocument();
    });

    // Duplicate p1-0 must appear only once
    expect(screen.getAllByText('Page1 Deal 0')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Load More Deals' })).not.toBeInTheDocument();
  });
});

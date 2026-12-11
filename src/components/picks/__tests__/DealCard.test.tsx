// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PublicDeal } from '@/lib/deals/dealTypes';
import DealCard from '../DealCard';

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

function makeDeal(overrides: Partial<PublicDeal> = {}): PublicDeal {
  return {
    id: 'firestore-doc-uuid-1',
    schemaVersion: 1,
    publicationVersion: 1,
    publicationId: 'pub-uuid-1',
    dealId: 501,
    slug: 'bose-quietcomfort-501',
    title: 'Bose QuietComfort Wireless Headphones',
    brand: 'Bose',
    marketplace: 'Amazon',
    category: 'Audio',
    dealType: 'PRICE_DROP',
    currentPrice: 19990,
    mrpPrice: 29990,
    discountPercent: 33,
    effectivePrice: 18490,
    couponCode: 'BOSE1500',
    offerText: 'Save extra with coupon',
    bankOfferText: '10% instant discount on ICICI Credit Cards',
    affiliateUrl: 'https://www.amazon.in/dp/B0CCZ26B5V?tag=dhrudhi-21',
    productUrl: 'https://www.amazon.in/dp/B0CCZ26B5V',
    imageUrl: 'https://storage.googleapis.com/demo-bucket/deal-images/ab/bose.webp',
    imageGallery: [{ url: 'https://storage.googleapis.com/demo-bucket/deal-images/ab/bose.webp', alt: 'Bose' }],
    imageAlt: 'Bose QuietComfort',
    imageStatus: 'AVAILABLE',
    sourceUpdatedAt: '2026-12-08T10:00:00.000Z',
    publishedAt: '2026-12-08T10:30:00.000Z',
    expiresAt: null,
    status: 'PUBLISHED',
    updatedAt: '2026-12-08T10:30:00.000Z',
    publicUrl: 'https://dhrudhi.in/picks/deal?id=pub-uuid-1',
    hasVerifiedAffiliateUrl: true,
    hasPermittedImage: true,
    ...overrides,
  };
}

describe('DealCard', () => {
  it('1. renders valid deal card with prices, MRP, coupon, bank offer, and Firestore doc.id detail URL', () => {
    render(<DealCard deal={makeDeal()} />);

    expect(screen.getByText('Bose')).toBeInTheDocument();
    expect(screen.getByText('Bose QuietComfort Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByText('Claim Deal on Amazon')).toBeInTheDocument();
    // The MRP discount is not a headline claim: no "% OFF" pill and no price badge without price history.
    expect(screen.queryByText('33% OFF')).not.toBeInTheDocument();
    expect(screen.queryByTestId('price-badge')).not.toBeInTheDocument();
    expect(screen.getByText(/18,490/)).toBeInTheDocument();
    expect(screen.getByText(/29,990/)).toBeInTheDocument();
    expect(screen.getByText('Coupon: BOSE1500')).toBeInTheDocument();
    expect(screen.getByText('10% instant discount on ICICI Credit Cards')).toBeInTheDocument();
    expect(screen.getByText(/Checked /)).toBeInTheDocument();

    // The whole card is the affiliate link (stretched title link); Details is a sibling link to the detail page.
    const affiliate = screen.getByRole('link', { name: /Claim Deal on Amazon: Bose QuietComfort/ });
    expect(affiliate).toHaveAttribute('href', expect.stringContaining('amazon.in'));
    expect(affiliate).toHaveAttribute('target', '_blank');
    expect(affiliate).toHaveAttribute('rel', 'noopener noreferrer sponsored');
    expect(affiliate.querySelector('a, button')).toBeNull();
    expect(screen.getByRole('link', { name: /View Deal: Bose QuietComfort/ })).toHaveAttribute(
      'href',
      expect.stringContaining('/picks/deal/?id='),
    );
    expect(document.querySelectorAll('a a, a button, button a')).toHaveLength(0);

    const img = screen.getByRole('img', { name: 'Bose QuietComfort' });
    expect(img).toHaveAttribute('src', 'https://storage.googleapis.com/demo-bucket/deal-images/ab/bose.webp');
  });

  it('2. displays neutral placeholder when permitted image is missing', () => {
    render(
      <DealCard
        deal={makeDeal({
          imageUrl: null,
          imageGallery: [],
          imageAlt: null,
          imageStatus: 'MISSING',
          hasPermittedImage: false,
        })}
      />,
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('No preview image')).toBeInTheDocument();
  });

  it('3. does not render a Buy Now CTA or substitute productUrl when affiliateUrl is missing', () => {
    render(
      <DealCard
        deal={makeDeal({
          affiliateUrl: null,
          hasVerifiedAffiliateUrl: false,
          productUrl: 'https://www.amazon.in/dp/B0CCZ26B5V',
        })}
      />,
    );

    expect(screen.queryByRole('link', { name: /Buy Now/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Buy Now/i })).not.toBeInTheDocument();
    expect(screen.queryAllByRole('link').filter((l) => l.getAttribute('target') === '_blank')).toHaveLength(0);
    expect(screen.getByTestId('deal-link-unavailable')).toBeInTheDocument();
  });

  it('4. omits missing prices, MRP, discount, and coupon fields without inventing values', () => {
    render(
      <DealCard
        deal={makeDeal({
          brand: null,
          currentPrice: null,
          effectivePrice: null,
          mrpPrice: null,
          discountPercent: null,
          couponCode: null,
          bankOfferText: null,
        })}
      />,
    );

    expect(screen.queryByText(/OFF/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Coupon:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/₹/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Claim Deal on Amazon/i })).toBeInTheDocument();
  });

  it('4b. falls back to "Claim Deal" when the marketplace is missing', () => {
    render(<DealCard deal={makeDeal({ marketplace: null })} />);
    expect(screen.getByTestId('deal-cta')).toHaveTextContent(/^Claim Deal$/);
  });

  it('5. formats expiry > 7 days away as "Ends DD MMM YYYY"', () => {
    render(
      <DealCard
        deal={makeDeal({
          expiresAt: '2026-12-31T18:29:59.000Z',
        })}
      />,
    );
    expect(screen.getByText('Ends 31 Dec 2026')).toBeInTheDocument();
  });

  it('shows only a price-history claim badge, never "New listing", on the card', () => {
    const base = {
      usualPrice: 1000, lowest30d: 900, lowest90d: 900, daysTracked: 20, observationCount: 6,
      trackingSince: '2026-11-21T10:00:00.000Z', lastCheckedAt: '2026-12-08T10:00:00.000Z', series: [],
    };
    const { rerender } = render(<DealCard deal={makeDeal({ priceInsight: { ...base, badge: 'VERIFIED_DROP' } })} />);
    expect(screen.getByTestId('price-badge')).toHaveTextContent('Verified Drop');
    rerender(<DealCard deal={makeDeal({ priceInsight: { ...base, badge: 'LOWEST_30D' } })} />);
    expect(screen.getByTestId('price-badge')).toHaveTextContent('Lowest in 30 days');
    rerender(<DealCard deal={makeDeal({ priceInsight: { ...base, badge: 'NEW_LISTING' } })} />);
    expect(screen.queryByTestId('price-badge')).not.toBeInTheDocument();
  });
});

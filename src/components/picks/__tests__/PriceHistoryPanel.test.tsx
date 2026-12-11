// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PriceInsight } from '@/lib/deals/dealTypes';
import PriceHistoryPanel from '../price/PriceHistoryPanel';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => cleanup());

const tracked: PriceInsight = {
  badge: 'VERIFIED_DROP',
  usualPrice: 1000,
  lowest30d: 899,
  lowest90d: 899,
  daysTracked: 21,
  observationCount: 6,
  trackingSince: '2026-11-20T10:00:00.000Z',
  lastCheckedAt: '2026-12-10T10:00:00.000Z',
  series: [
    { t: '2026-11-20T10:00:00.000Z', p: 1000 },
    { t: '2026-12-01T10:00:00.000Z', p: 1010 },
    { t: '2026-12-10T10:00:00.000Z', p: 899 },
  ],
};

describe('PriceHistoryPanel', () => {
  it('shows the badge, usual price, 30-day low and a chart', () => {
    render(<PriceHistoryPanel insight={tracked} />);
    expect(screen.getByTestId('price-badge')).toHaveTextContent('Verified Drop');
    expect(screen.getByTestId('usual-price')).toHaveTextContent('1,000');
    expect(screen.getByTestId('lowest-30d')).toHaveTextContent('899');
    expect(screen.getByTestId('price-chart')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'How we verify prices' })).toHaveAttribute('href', '/picks/how-we-verify-prices/');
    expect(screen.getByText(/Prices can\s+change after our last check/)).toBeInTheDocument();
  });

  it('shows an honest empty state and no claim for a new listing', () => {
    render(
      <PriceHistoryPanel
        insight={{ ...tracked, badge: 'NEW_LISTING', usualPrice: null, lowest30d: null, lowest90d: null, daysTracked: 2,
          trackingSince: '2026-12-09T10:00:00.000Z', series: [{ t: '2026-12-09T10:00:00.000Z', p: 899 }] }}
      />,
    );
    expect(screen.getByTestId('price-history-empty')).toHaveTextContent('Tracking started 9 Dec 2026');
    expect(screen.queryByTestId('price-chart')).not.toBeInTheDocument();
    expect(screen.queryByTestId('usual-price')).not.toBeInTheDocument();
    expect(screen.getByTestId('price-badge')).toHaveTextContent('New listing');
  });

  it('renders nothing when no price was recorded', () => {
    const { container } = render(<PriceHistoryPanel insight={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});

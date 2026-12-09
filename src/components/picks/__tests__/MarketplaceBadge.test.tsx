// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import MarketplaceBadge, {
  isAmazonTagRendered,
  resolveMarketplaceKey,
  shouldRenderMarkImage,
} from '../MarketplaceBadge';

afterEach(() => {
  cleanup();
});

describe('MarketplaceBadge & Manifest Rules', () => {
  it('renders text fallback in production mode when marks are unverified/missing', () => {
    render(<MarketplaceBadge marketplace="Flipkart" variant="card" isPreview={false} />);
    expect(screen.getByText('Flipkart')).toBeInTheDocument();
    expect(screen.queryByRole('img', { hidden: true })).not.toBeInTheDocument();
  });

  it('renders WebP mark image in preview mode for unverified marks', () => {
    const { container } = render(
      <MarketplaceBadge marketplace="Flipkart" variant="strip" isPreview={true} />,
    );
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('/picks/logos/flipkart.webp');
  });

  it('renders Amazon as text on cards and omits Amazon tag when status is missing', () => {
    expect(resolveMarketplaceKey('Amazon')).toBe('amazon');
    expect(shouldRenderMarkImage('amazon', false)).toBeNull();
    expect(shouldRenderMarkImage('amazon', true)).toBeNull();
    expect(isAmazonTagRendered(false)).toBe(false);

    const { container } = render(
      <MarketplaceBadge marketplace="Amazon" variant="card" isPreview={true} />,
    );
    expect(screen.getByText('Amazon')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });
});

'use client';

import React, { useEffect, useRef, useState } from 'react';

interface MarketplaceBadgeProps {
  marketplace: string | null;
  className?: string;
}

const KNOWN_LOGO_SLUGS: Record<string, string> = {
  amazon: 'amazon',
  'amazon.in': 'amazon',
  flipkart: 'flipkart',
  myntra: 'myntra',
  ajio: 'ajio',
  firstcry: 'firstcry',
  croma: 'croma',
};

export function getMarketplaceLogoPath(marketplace: string | null): string | null {
  if (!marketplace) return null;
  const normalized = marketplace.trim().toLowerCase();
  const slug = KNOWN_LOGO_SLUGS[normalized];
  return slug ? `/picks/logos/${slug}.png` : null;
}

export default function MarketplaceBadge({ marketplace, className = '' }: MarketplaceBadgeProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const logoPath = getMarketplaceLogoPath(marketplace);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setLogoFailed(true);
    }
  }, [logoPath]);

  if (!marketplace) return null;

  if (!logoPath || logoFailed) {
    return (
      <span
        className={`inline-flex items-center text-xs font-semibold tracking-tight text-[#5a5b56] ${className}`}
      >
        {marketplace}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={logoPath}
        alt=""
        aria-hidden="true"
        width={64}
        height={20}
        loading="lazy"
        decoding="async"
        onError={() => setLogoFailed(true)}
        className="h-5 w-auto max-w-[72px] object-contain"
      />
      <span className="sr-only">{marketplace}</span>
    </span>
  );
}

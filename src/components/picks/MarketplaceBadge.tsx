'use client';

import React, { useEffect, useRef, useState } from 'react';
import rawManifest from '../../../public/picks/logos/manifest.json';

export type MarkStatus = 'official' | 'unverified' | 'missing';

export interface LogoManifestEntry {
  file: string | null;
  horizontalFile?: string | null;
  alt: string;
  status: MarkStatus;
  cardStamp?: 'text' | 'tag';
}

export type LogoManifest = Record<string, LogoManifestEntry | string>;

const MANIFEST = rawManifest as unknown as LogoManifest;

const MARKETPLACE_KEY_MAP: Record<string, string> = {
  amazon: 'amazon',
  'amazon.in': 'amazon',
  flipkart: 'flipkart',
  myntra: 'myntra',
  ajio: 'ajio',
  firstcry: 'firstcry',
  croma: 'croma',
  nykaa: 'nykaa',
  snapdeal: 'snapdeal',
  'tata cliq': 'tatacliq',
  tatacliq: 'tatacliq',
  meesho: 'meesho',
  jiomart: 'jiomart',
};

export function resolveMarketplaceKey(marketplace: string | null): string | null {
  if (!marketplace) return null;
  return MARKETPLACE_KEY_MAP[marketplace.trim().toLowerCase()] ?? null;
}

export function shouldRenderMarkImage(
  key: string | null,
  isPreviewMode: boolean,
): LogoManifestEntry | null {
  if (!key) return null;
  const entry = MANIFEST[key];
  if (!entry || typeof entry === 'string' || !entry.file) return null;
  if (entry.status === 'official') return entry;
  if (isPreviewMode && entry.status === 'unverified') return entry;
  return null;
}

export function isAmazonTagRendered(isPreviewMode: boolean): boolean {
  return Boolean(shouldRenderMarkImage('amazon', isPreviewMode));
}

interface MarketplaceBadgeProps {
  marketplace: string | null;
  variant?: 'card' | 'strip';
  isPreview?: boolean;
  /** Skip the plain-text name when no logo renders (e.g. the CTA already names the store). */
  hideTextFallback?: boolean;
  className?: string;
}

export default function MarketplaceBadge({
  marketplace,
  variant = 'card',
  isPreview = false,
  hideTextFallback = false,
  className = '',
}: MarketplaceBadgeProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const key = resolveMarketplaceKey(marketplace);
  const entry = shouldRenderMarkImage(key, isPreview);
  const isAmazon = key === 'amazon';
  const amazonWantsTextOnCard =
    isAmazon && variant === 'card' && entry?.cardStamp !== 'tag';

  const logoPath = entry && !amazonWantsTextOnCard ? entry.file : null;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setLogoFailed(true);
    }
  }, [logoPath]);

  if (!marketplace) return null;

  if (!logoPath || logoFailed) {
    if (hideTextFallback) return null;
    return (
      <span
        className={`inline-flex items-center text-xs font-semibold tracking-tight text-[#5a5b56] ${className}`}
      >
        {marketplace}
      </span>
    );
  }

  // Amazon tag: strictly unaltered, zero border/outline/shadow/filter/opacity, hover translateY only, min-width >= 125px
  if (isAmazon) {
    return (
      <span
        data-testid="amazon-tag-wrap"
        className={`inline-flex items-center ${className}`}
        style={{
          paddingLeft: 'var(--amazon-clear-x, 12px)',
          paddingRight: 'var(--amazon-clear-x, 12px)',
          paddingTop: 'var(--amazon-clear-y, 6px)',
          paddingBottom: 'var(--amazon-clear-y, 6px)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={logoPath}
          alt={entry?.alt ?? 'Available at Amazon'}
          width={125}
          height={42}
          loading="lazy"
          decoding="async"
          onError={() => setLogoFailed(true)}
          className="min-w-[125px] w-[125px] h-auto transition-transform duration-200 hover:-translate-y-0.5"
          style={{
            border: 'none',
            outline: 'none',
            filter: 'none',
            boxShadow: 'none',
            opacity: 1,
          }}
        />
      </span>
    );
  }

  const heightClass =
    variant === 'strip'
      ? 'h-[26px] w-auto max-w-[112px]'
      : 'h-[22px] w-auto max-w-[100px]';

  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={logoPath}
        alt=""
        aria-hidden="true"
        width={96}
        height={variant === 'strip' ? 26 : 22}
        loading="lazy"
        decoding="async"
        onError={() => setLogoFailed(true)}
        className={`${heightClass} object-contain`}
      />
      <span className="sr-only">{marketplace}</span>
    </span>
  );
}

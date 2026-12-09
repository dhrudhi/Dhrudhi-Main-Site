'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import Link from 'next/link';
import { Leaf, Zap, Star } from 'lucide-react';
import { formatCheckedTimestamp } from '@/lib/deals/dealFormatters';
import { isAmazonTagRendered } from './MarketplaceBadge';

export interface PicksLiveSummary {
  liveCount: number;
  lastUpdatedAt: string | null;
}

interface PicksSummaryContextValue {
  summary: PicksLiveSummary;
  setSummary: React.Dispatch<React.SetStateAction<PicksLiveSummary>>;
}

const PicksSummaryContext = createContext<PicksSummaryContextValue | null>(null);

export function usePicksSummary(): PicksSummaryContextValue | null {
  return useContext(PicksSummaryContext);
}

export function getConfiguredChannelUrl(): string | null {
  const tg = process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL?.trim();
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim();
  if (tg) return tg;
  if (wa) return wa;
  return null;
}

interface PicksShellProps {
  children: React.ReactNode;
}

export default function PicksShell({ children }: PicksShellProps) {
  const [summary, setSummary] = useState<PicksLiveSummary>({
    liveCount: 0,
    lastUpdatedAt: null,
  });

  const channelUrl = getConfiguredChannelUrl();
  const isPreviewMode = process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1';
  const showAmazonTrademark = isAmazonTagRendered(isPreviewMode);
  const lastUpdatedText = useMemo(
    () => (summary.lastUpdatedAt ? formatCheckedTimestamp(summary.lastUpdatedAt) : null),
    [summary.lastUpdatedAt],
  );

  const announcementText =
    summary.liveCount > 0 && lastUpdatedText
      ? `${summary.liveCount} ${summary.liveCount === 1 ? 'deal' : 'deals'} live - last updated ${lastUpdatedText}`
      : summary.liveCount > 0
        ? `${summary.liveCount} ${summary.liveCount === 1 ? 'deal' : 'deals'} live`
        : 'Curated deals updated daily';

  return (
    <PicksSummaryContext.Provider value={{ summary, setSummary }}>
      <div className="picks-theme min-h-screen flex flex-col bg-[#fcfbf6] text-[#191917] overflow-x-hidden">
        {/* Top Announcement Bar */}
        <div
          data-landmark="announcement-bar"
          className="w-full h-[58px] bg-[#fcfbf6] border-b border-[#e9ddc3]/50 px-4 flex flex-col items-center justify-center gap-0.5 text-center"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#191917]">
            <span className="picks-pulse-dot shrink-0" aria-hidden="true" />
            <span>{announcementText}</span>
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#f5f1e6] border border-[#e9ddc3] text-[11px] font-medium text-[#5a5b56]">
            Every price shows when we last checked it
          </span>
        </div>

        {/* Header */}
        <header
          data-landmark="header"
          className="sticky top-0 z-40 bg-[#fcfbf6]/95 backdrop-blur-md border-b border-[#e9ddc3]/60"
        >
          <div className="max-w-[1072px] mx-auto px-4 sm:px-6 h-[66px] flex items-center justify-between gap-3">
            <Link
              href="/picks/"
              className="inline-flex items-center gap-2.5 text-[#191917] hover:text-[#1b6d56] transition-colors"
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shadow-xs border border-[#b29c62]"
                style={{
                  background: 'linear-gradient(135deg, #f5dc88 0%, #c89b3c 100%)',
                }}
              >
                <Leaf className="w-4 h-4 text-[#191917]" aria-hidden="true" />
              </span>
              <span className="picks-serif font-bold text-xl tracking-tight">
                Dhrudhi Picks
              </span>
            </Link>

            <nav aria-label="Picks navigation" className="flex items-center gap-2.5">
              <Link
                href="/picks/#picks-grid"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#e9ddc3] bg-[#f8f4eb] hover:bg-[#f5f1e6] text-[#191917] text-xs font-semibold transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#b29c62]" aria-hidden="true" />
                <span>Latest Deals</span>
              </Link>

              {channelUrl && (
                <a
                  href={channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#b29c62] text-[#191917] text-xs font-semibold shadow-xs transition-transform hover:-translate-y-0.5"
                  style={{
                    background: 'linear-gradient(135deg, #f5dc88 0%, #e4c26b 100%)',
                  }}
                >
                  <Star className="w-3.5 h-3.5 text-[#191917]" aria-hidden="true" />
                  <span>Join our channel</span>
                </a>
              )}
            </nav>
          </div>
        </header>

        <main id="main-content" className="flex-1 min-w-0 w-full">
          {children}
        </main>

        <footer className="border-t border-[#e9ddc3] bg-[#fdfaf1] text-[#5a5b56]">
          <div className="max-w-[1072px] mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
            <div className="space-y-1.5">
              <p className="picks-serif font-bold text-[#191917]">Dhrudhi Picks</p>
              <p className="text-xs text-[#5a5b56] max-w-2xl">
                Brand names and logos are trademarks of their respective owners. Dhrudhi Picks is an independent site and earns commissions through affiliate programmes.
              </p>
              {showAmazonTrademark && (
                <p className="text-[11px] text-[#5a5b56]">
                  Amazon and the Amazon logo are trademarks of Amazon.com, Inc. or its affiliates.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium shrink-0">
              <Link href="/" className="hover:text-[#1b6d56] transition-colors">
                Home
              </Link>
              <Link href="/picks/" className="hover:text-[#1b6d56] transition-colors">
                All Deals
              </Link>
              <Link href="/about/" className="hover:text-[#1b6d56] transition-colors">
                About
              </Link>
              <Link href="/contact/" className="hover:text-[#1b6d56] transition-colors">
                Contact
              </Link>
              <Link href="/privacy/" className="hover:text-[#1b6d56] transition-colors">
                Privacy
              </Link>
              <Link href="/affiliate-disclosure/" className="hover:text-[#1b6d56] transition-colors">
                Affiliate Disclosure
              </Link>
              <Link href="/terms/" className="hover:text-[#1b6d56] transition-colors">
                Terms
              </Link>
              <Link href="/editorial-policy/" className="hover:text-[#1b6d56] transition-colors">
                Editorial Policy
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </PicksSummaryContext.Provider>
  );
}

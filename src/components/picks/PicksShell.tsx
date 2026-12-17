'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import Link from 'next/link';
import { Leaf, Zap } from 'lucide-react';
import { SiTelegram, SiWhatsapp } from 'react-icons/si';
import { getDealChannels, type DealChannel } from '@/lib/deals/dealChannels';
import { formatCheckedTimestamp } from '@/lib/deals/dealFormatters';
import { isAmazonTagRendered } from './MarketplaceBadge';
import PicksWordmark from './PicksWordmark';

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

function ChannelIcon({ id, className }: { id: DealChannel['id']; className?: string }) {
  return id === 'telegram' ? (
    <SiTelegram className={className} aria-hidden="true" />
  ) : (
    // Official WhatsApp glyph (Simple Icons), white on WhatsApp green per brand guidance.
    <SiWhatsapp className={className} aria-hidden="true" />
  );
}

// Brand-coloured join buttons (white text keeps WCAG AA contrast on both).
const CHANNEL_BUTTON_CLASS: Record<DealChannel['id'], string> = {
  whatsapp: 'bg-[#15803d] hover:bg-[#166534] border-[#166534]',
  telegram: 'bg-[#2481cc] hover:bg-[#1c6aa8] border-[#1c6aa8]',
};

function DealAlertsBand({ channels }: { channels: DealChannel[] }) {
  if (channels.length === 0) return null;
  return (
    <section
      id="deal-alerts"
      data-landmark="deal-alerts"
      aria-labelledby="deal-alerts-heading"
      className="border-t border-[#e9ddc3] bg-[#f5f1e6]"
    >
      <div className="picks-container py-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <h2 id="deal-alerts-heading" className="picks-serif text-xl font-bold text-[#191917]">
            Join our deal alerts
          </h2>
          <p className="text-sm text-[#5a5b56]">
            Get the same hand-checked deals from this page on your phone. Every post links back here, so you can see when we last checked the price.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          {channels.map(channel => (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              data-channel={channel.id}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-white text-sm font-semibold shadow-xs transition-all hover:-translate-y-0.5 ${CHANNEL_BUTTON_CLASS[channel.id]}`}
            >
              <ChannelIcon id={channel.id} className="w-4 h-4" />
              <span>Join on {channel.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

interface PicksShellProps {
  children: React.ReactNode;
  /** Real count and last-checked time from the build snapshot, so the header renders in static HTML. */
  initialSummary?: PicksLiveSummary;
}

export default function PicksShell({ children, initialSummary }: PicksShellProps) {
  const [summary, setSummary] = useState<PicksLiveSummary>(
    () => initialSummary ?? { liveCount: 0, lastUpdatedAt: null },
  );

  const channels = getDealChannels();
  const headerChannel = channels[0] ?? null;
  const isPreviewMode = process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1';
  const showAmazonTrademark = isAmazonTagRendered(isPreviewMode);
  const lastUpdatedText = useMemo(
    () => (summary.lastUpdatedAt ? formatCheckedTimestamp(summary.lastUpdatedAt) : null),
    [summary.lastUpdatedAt],
  );

  // Honest status only: a real count and a real last-checked time, or a plain statement.
  const statusText =
    summary.liveCount > 0 && lastUpdatedText
      ? `${summary.liveCount} ${summary.liveCount === 1 ? 'deal' : 'deals'} · prices last checked ${lastUpdatedText}`
      : 'Every price shows when we last checked it';

  return (
    <PicksSummaryContext.Provider value={{ summary, setSummary }}>
      <div className="picks-theme min-h-screen flex flex-col bg-[#fcfbf6] text-[#191917] overflow-x-hidden">
        {/* Header: logo | checked-time pill | actions (single row, as in the original reference) */}
        <header
          data-landmark="header"
          className="sticky top-0 z-40 bg-[#fcfbf6]/95 backdrop-blur-md border-b border-[#e9ddc3]/60"
        >
          <div className="picks-container h-[68px] grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <Link
              href="/picks/"
              aria-label="Dhrudhi Picks home"
              className="inline-flex items-center gap-2.5 text-[#191917] hover:text-[#1b6d56] transition-colors"
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shadow-xs border border-[#b29c62]"
                style={{
                  background: 'linear-gradient(135deg, #f5dc88 0%, #c89b3c 100%)',
                }}
              >
                <Leaf className="w-[18px] h-[18px] text-[#191917]" aria-hidden="true" />
              </span>
              <PicksWordmark />
            </Link>

            <div className="flex justify-center min-w-0">
              <span
                data-landmark="announcement-bar"
                className="hidden md:inline-flex items-center gap-2 max-w-full truncate px-3 py-1 rounded-full bg-[#f5f1e6] border border-[#e9ddc3] text-[11.5px] font-medium text-[#5a5b56]"
              >
                {summary.liveCount > 0 && (
                  <span className="picks-pulse-dot shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{statusText}</span>
              </span>
            </div>

            <nav aria-label="Picks navigation" className="flex items-center gap-2 sm:gap-2.5 justify-self-end">
              <Link
                href="/picks/#picks-grid"
                aria-label="Latest Deals"
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 sm:px-3.5 py-1.5 rounded-full border border-[#e9ddc3] bg-[#f8f4eb] hover:bg-[#f5f1e6] text-[#191917] text-xs font-semibold transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#b29c62]" aria-hidden="true" />
                <span className="hidden sm:inline">Latest Deals</span>
              </Link>

              {headerChannel && (
                <a
                  href={headerChannel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Join our deal alerts on ${headerChannel.name}`}
                  data-channel={headerChannel.id}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-full border text-white text-xs font-semibold shadow-xs transition-all hover:-translate-y-0.5 ${CHANNEL_BUTTON_CLASS[headerChannel.id]}`}
                >
                  <ChannelIcon id={headerChannel.id} className="w-3.5 h-3.5" />
                  <span>
                    Join<span className="hidden sm:inline"> deal alerts</span>
                  </span>
                </a>
              )}
            </nav>
          </div>
        </header>

        <main id="main-content" className="flex-1 min-w-0 w-full">
          {children}
        </main>

        <DealAlertsBand channels={channels} />

        <footer className="border-t border-[#e9ddc3] bg-[#fdfaf1] text-[#5a5b56]">
          <div className="picks-container py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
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

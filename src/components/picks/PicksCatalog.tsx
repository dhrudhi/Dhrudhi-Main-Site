'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Clock,
  Info,
  Loader2,
  RefreshCw,
  SearchX,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { DEFAULT_DEALS_PAGE_SIZE, type DealFirestoreAdapter } from '@/lib/deals/dealRepository';
import { loadDealsBatch, mergeDealsWithoutDuplicates } from '@/lib/deals/dealPagination';
import DealCard, { type DealCardDeal } from './DealCard';
import MarketplaceBadge from './MarketplaceBadge';
import { getConfiguredChannelUrl, usePicksSummary } from './PicksShell';

type CatalogStatus = 'loading' | 'ready' | 'unconfigured' | 'error';

interface PicksCatalogProps {
  adapter?: DealFirestoreAdapter;
  previewDeals?: DealCardDeal[];
}

const FEATURED_STORES = ['Amazon', 'Flipkart', 'Myntra', 'AJIO', 'FirstCry', 'Croma'] as const;

export default function PicksCatalog({ adapter, previewDeals }: PicksCatalogProps = {}) {
  const summaryCtx = usePicksSummary();
  const setSummary = summaryCtx?.setSummary;

  const [deals, setDeals] = useState<DealCardDeal[]>([]);
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<unknown | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const [marketplaceFilter, setMarketplaceFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = heroImgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setHeroImgFailed(true);
    }
  }, []);

  const [knownMarketplaces, setKnownMarketplaces] = useState<string[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);

  const channelUrl = getConfiguredChannelUrl();

  const recordFacetOptions = useCallback((loaded: DealCardDeal[]) => {
    setKnownMarketplaces((prev) => {
      const set = new Set(prev);
      for (const d of loaded) {
        if (d.marketplace) set.add(d.marketplace);
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b));
    });
    setKnownCategories((prev) => {
      const set = new Set(prev);
      for (const d of loaded) {
        if (d.category) set.add(d.category);
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b));
    });
  }, []);

  const fetchInitial = useCallback(async () => {
    if (previewDeals && previewDeals.length > 0 && !adapter) {
      const previewState =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('__state')
          : null;
      if (previewState === 'loading') {
        setStatus('loading');
        return;
      }
      if (previewState === 'error') {
        setDeals([]);
        setStatus('error');
        setErrorMessage('Simulated network error while loading deals.');
        return;
      }
      if (previewState === 'empty') {
        setDeals([]);
        setStatus('ready');
        return;
      }
      const filtered = previewDeals.filter((d) => {
        if (marketplaceFilter && d.marketplace !== marketplaceFilter) return false;
        if (categoryFilter && d.category !== categoryFilter) return false;
        return true;
      });
      setDeals(filtered);
      setNextCursor(null);
      setHasMore(false);
      recordFacetOptions(previewDeals);
      setStatus('ready');
      return;
    }

    setStatus('loading');
    setErrorMessage(null);
    setLoadMoreError(null);

    const res = await loadDealsBatch(
      {
        pageSize: DEFAULT_DEALS_PAGE_SIZE,
        marketplace: marketplaceFilter || undefined,
        category: categoryFilter || undefined,
      },
      adapter,
    );

    if (!res.ok) {
      setDeals([]);
      setNextCursor(null);
      setHasMore(false);
      setStatus(res.errorCode === 'not_configured' ? 'unconfigured' : 'error');
      setErrorMessage(res.message);
      return;
    }

    setDeals(res.deals);
    setNextCursor(res.nextCursor);
    setHasMore(res.hasMore);
    recordFacetOptions(res.deals);
    setStatus('ready');
  }, [marketplaceFilter, categoryFilter, recordFacetOptions, adapter, previewDeals]);

  useEffect(() => {
    void fetchInitial();
  }, [fetchInitial]);

  // Report real live deal count & latest checked timestamp to PicksShell announcement bar
  useEffect(() => {
    if (!setSummary) return;
    let latest: string | null = null;
    let latestMs = -1;
    for (const d of deals) {
      const ts = d.sourceUpdatedAt ?? d.publishedAt ?? d.updatedAt;
      if (!ts) continue;
      const ms = Date.parse(ts);
      if (Number.isFinite(ms) && ms > latestMs) {
        latestMs = ms;
        latest = ts;
      }
    }
    setSummary({ liveCount: deals.length, lastUpdatedAt: latest });
  }, [deals, setSummary]);

  const handleLoadMore = async () => {
    if (!hasMore || loadingMore || nextCursor === null) {
      return;
    }
    setLoadingMore(true);
    setLoadMoreError(null);

    const res = await loadDealsBatch(
      {
        pageSize: DEFAULT_DEALS_PAGE_SIZE,
        cursor: nextCursor,
        marketplace: marketplaceFilter || undefined,
        category: categoryFilter || undefined,
      },
      adapter,
    );

    setLoadingMore(false);

    if (!res.ok) {
      setLoadMoreError(res.message);
      return;
    }

    setDeals((prev) => mergeDealsWithoutDuplicates(prev, res.deals));
    setNextCursor(res.nextCursor);
    setHasMore(res.hasMore);
    recordFacetOptions(res.deals);
  };

  const hasActiveFilters = Boolean(marketplaceFilter || categoryFilter || featuredOnly);

  const clearFilters = () => {
    setMarketplaceFilter('');
    setCategoryFilter('');
    setFeaturedOnly(false);
  };

  const marketplaceOptions = useMemo(() => {
    const set = new Set(knownMarketplaces);
    if (marketplaceFilter) set.add(marketplaceFilter);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [knownMarketplaces, marketplaceFilter]);

  const categoryOptions = useMemo(() => {
    const set = new Set(knownCategories);
    if (categoryFilter) set.add(categoryFilter);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [knownCategories, categoryFilter]);

  const hasFeaturedDeals = useMemo(
    () => deals.some((d) => Boolean(d.featured)),
    [deals],
  );

  const visibleDeals = useMemo(
    () => (featuredOnly ? deals.filter((d) => Boolean(d.featured)) : deals),
    [deals, featuredOnly],
  );

  const trustItems = useMemo(() => {
    const base = [
      { icon: Clock, label: 'Price time-stamped' },
      { icon: Ticket, label: 'Coupons & bank offers listed' },
      { icon: ShieldCheck, label: 'Trusted marketplaces' },
    ];
    if (channelUrl) {
      base.push({ icon: Bell, label: 'Updates on Telegram & WhatsApp' });
    }
    return base;
  }, [channelUrl]);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section
        aria-label="Featured introduction"
        className="w-full border-b border-[#e9ddc3]/50"
        style={{
          background: 'linear-gradient(180deg, #fcfbf6 0%, #f5f1e6 100%)',
        }}
      >
        <div className="max-w-[1072px] mx-auto px-4 sm:px-6 pt-1 pb-5 grid grid-cols-1 md:grid-cols-12 items-start gap-6">
          <div className="md:col-span-6 space-y-2.5 min-w-0">
            <h1
              data-landmark="hero-headline"
              className="picks-serif font-bold text-[34px] sm:text-[40px] md:text-[44px] leading-[1.06] tracking-[-0.02em] text-[#191917]"
            >
              Deals worth{' '}
              <em className="relative inline-block italic text-[#a5905b]">
                your money.
                <svg
                  viewBox="0 0 220 14"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 w-full h-3 pointer-events-none"
                >
                  <path
                    d="M3 10.5C58 4.2 146 2.8 217 8.5"
                    stroke="#b29c62"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </em>
              <br />
              Handpicked daily.
            </h1>

            <p data-landmark="hero-subtext" className="text-[15px] text-[#5a5b56] leading-relaxed max-w-md">
              Handpicked deals from trusted Indian marketplaces. Every price shows when we last checked it.
            </p>

            <div className="pt-2.5">
              <a
                href="#picks-grid"
                data-landmark="hero-cta"
                className="picks-btn-ripple inline-flex items-center gap-2.5 px-6 h-[42px] rounded-xl bg-[#1b6d56] hover:bg-[#164f3c] text-white text-[14px] font-semibold shadow-sm"
              >
                <span>Explore Today&apos;s Drops</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="md:col-span-6 flex justify-center md:justify-end min-w-0">
            <div className="picks-hero-float relative w-full max-w-[440px]">
              {!heroImgFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  ref={heroImgRef}
                  src="/picks/hero.webp"
                  alt="Curated deals from trusted Indian marketplaces"
                  width={440}
                  height={230}
                  decoding="async"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-[230px] rounded-2xl object-contain"
                />
              ) : (
                <div
                  className="w-full h-[230px] rounded-2xl border border-[#e9ddc3] flex flex-col items-center justify-center p-6 text-center gap-2"
                  style={{
                    background: 'radial-gradient(circle at 50% 45%, #fffdf8 0%, #efe6d0 100%)',
                  }}
                >
                  <Sparkles className="w-8 h-8 text-[#b29c62]" aria-hidden="true" />
                  <p className="picks-serif font-bold text-lg text-[#191917]">
                    Curated Daily Picks
                  </p>
                  <p className="text-xs text-[#5a5b56] max-w-[260px]">
                    Verified price drops, coupons, and bank offers across Indian marketplaces
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section aria-label="Why Dhrudhi Picks" className="max-w-[1072px] mx-auto px-4 sm:px-6 mt-2.5 relative z-10">
        <div
          data-landmark="trust-strip"
          className="rounded-2xl border border-[#e9ddc3] shadow-xs px-4 py-3.5 md:h-[56px] flex items-center"
          style={{
            background: 'linear-gradient(180deg, #fcfaf3 0%, #f5efe0 100%)',
          }}
        >
          <ul
            className={`w-full grid grid-cols-2 ${
              trustItems.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'
            } gap-3 md:gap-0 md:divide-x md:divide-[#e2d4b5]`}
          >
            {trustItems.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center justify-start md:justify-center gap-2 px-2 md:px-4 text-xs font-medium text-[#191917]"
              >
                <Icon className="w-4 h-4 shrink-0 text-[#b29c62]" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section
        id="picks-grid"
        aria-label="Today's Top Collector Picks"
        className="w-full max-w-[1072px] mx-auto px-4 sm:px-6 pt-9 pb-2 space-y-3.5 overflow-x-hidden"
      >
        {/* Section Title + Category Chips */}
        <div
          data-landmark="section-header"
          className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:min-h-[40px] w-full min-w-0"
        >
          <h2 className="font-bold text-[24px] text-[#191917] tracking-[-0.02em] shrink-0">
            Today&apos;s Top Collector Picks
          </h2>

          {/* Horizontally scrollable category chips */}
          <div className="flex items-center gap-2 overflow-x-auto w-full max-w-[calc(100vw-2rem)] md:w-auto md:max-w-none pb-1">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('');
                setFeaturedOnly(false);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                !categoryFilter && !featuredOnly
                  ? 'bg-[#f7f0dc] border-[#b29c62] text-[#191917]'
                  : 'bg-white border-[#e8e2d3] text-[#5a5b56] hover:border-[#b29c62] hover:text-[#191917]'
              }`}
            >
              All Picks
            </button>

            {categoryOptions.map((cat) => {
              const active = categoryFilter === cat && !featuredOnly;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setFeaturedOnly(false);
                    setCategoryFilter(active ? '' : cat);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#f7f0dc] border-[#b29c62] text-[#191917]'
                      : 'bg-white border-[#e8e2d3] text-[#5a5b56] hover:border-[#b29c62] hover:text-[#191917]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            {hasFeaturedDeals && (
              <button
                type="button"
                onClick={() => setFeaturedOnly((prev) => !prev)}
                className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  featuredOnly
                    ? 'bg-[#f7f0dc] border-[#b29c62] text-[#191917]'
                    : 'bg-white border-[#e8e2d3] text-[#5a5b56] hover:border-[#b29c62] hover:text-[#191917]'
                }`}
              >
                <Sparkles className="w-3 h-3 text-[#b29c62]" aria-hidden="true" />
                <span>Editorial Favorites</span>
              </button>
            )}
          </div>
        </div>

        {/* Screen-reader & keyboard-accessible facet selects (kept synced with chips/store strip) */}
        <div className="sr-only">
          <label>
            Marketplace
            <select
              aria-label="Filter by marketplace"
              value={marketplaceFilter}
              onChange={(e) => setMarketplaceFilter(e.target.value)}
            >
              <option value="">All Marketplaces</option>
              {marketplaceOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setFeaturedOnly(false);
                setCategoryFilter(e.target.value);
              }}
            >
              <option value="">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Active filter bar */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#f7f2e5] border border-[#e9ddc3] text-xs">
            <span className="text-[#191917] font-medium">
              Filtering:{' '}
              {[
                marketplaceFilter && `Store: ${marketplaceFilter}`,
                categoryFilter && `Category: ${categoryFilter}`,
                featuredOnly && 'Editorial Favorites',
              ]
                .filter(Boolean)
                .join(' • ')}
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="px-3 py-1 rounded-full bg-white border border-[#d4b872] text-[#191917] font-semibold hover:bg-[#fcfbf6] transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Initial Loading State */}
        {status === 'loading' && (
          <section aria-busy="true" aria-label="Loading deals">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#e8e2d3] overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-[#f8f4eb]" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 w-16 bg-[#efe9da] rounded" />
                    <div className="h-4 w-4/5 bg-[#efe9da] rounded" />
                    <div className="h-6 w-24 bg-[#e9ddc3] rounded" />
                    <div className="h-9 w-full bg-[#dce5de] rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Unconfigured State (friendly message; never exposes internal config state) */}
        {status === 'unconfigured' && (
          <section className="bg-white rounded-2xl border border-[#e9ddc3] p-8 sm:p-12 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#f5f1e6] border border-[#e9ddc3] text-[#856826] flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="picks-serif text-xl font-bold text-[#191917]">
              Deals are being updated, check back soon
            </h3>
            <p className="text-sm text-[#5a5b56] max-w-md mx-auto">
              Our curated Indian marketplace deals are refreshed throughout the day. Please check back shortly for the latest verified price drops.
            </p>
          </section>
        )}

        {/* Firestore Fetch Error State */}
        {status === 'error' && (
          <section className="bg-white rounded-2xl border border-[#e9ddc3] p-8 sm:p-12 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#fef3e8] border border-[#f2d0a9] text-[#92661d] flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="picks-serif text-xl font-bold text-[#191917]">
                Unable to load deals right now
              </h3>
              <p className="text-sm text-[#5a5b56] max-w-md mx-auto">
                {errorMessage ?? 'An unexpected error occurred while fetching published deals.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchInitial()}
              className="picks-btn-ripple inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1b6d56] hover:bg-[#164f3c] text-white text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </section>
        )}

        {/* Empty Published Collection (no active filters) */}
        {status === 'ready' && visibleDeals.length === 0 && !hasActiveFilters && (
          <section className="bg-white rounded-2xl border border-[#e9ddc3] p-8 sm:p-12 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#f5f1e6] border border-[#e9ddc3] text-[#1b6d56] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="picks-serif text-xl font-bold text-[#191917]">
              No published deals right now
            </h3>
            <p className="text-sm text-[#5a5b56] max-w-md mx-auto">
              New curated deals are reviewed and published regularly. Check back soon for fresh price drops and verified offers.
            </p>
          </section>
        )}

        {/* Empty Filtered Results */}
        {status === 'ready' && visibleDeals.length === 0 && hasActiveFilters && (
          <section className="bg-white rounded-2xl border border-[#e9ddc3] p-8 sm:p-12 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#f5f1e6] border border-[#e9ddc3] text-[#856826] flex items-center justify-center mx-auto">
              <SearchX className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="picks-serif text-xl font-bold text-[#191917]">
                No matching deals found
              </h3>
              <p className="text-sm text-[#5a5b56] max-w-md mx-auto">
                No active deals matched your selected filters. Try clearing your filters to view all available picks.
              </p>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="picks-btn-ripple inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1b6d56] hover:bg-[#164f3c] text-white text-sm font-semibold"
            >
              Clear filters
            </button>
          </section>
        )}

        {/* 4-Column Deal Grid */}
        {status === 'ready' && visibleDeals.length > 0 && (
          <div className="space-y-5">
            <div
              data-landmark="card-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
            >
              {visibleDeals.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))}
            </div>

            {loadMoreError && (
              <div className="rounded-xl bg-[#fef3e8] border border-[#f2d0a9] p-3.5 text-sm text-[#92661d] text-center">
                Could not load more deals: {loadMoreError}
              </div>
            )}

            {hasMore && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void handleLoadMore()}
                  className="picks-btn-ripple inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-[#d4b872] hover:bg-[#f7f0dc] disabled:opacity-60 text-[#191917] text-sm font-semibold shadow-xs"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Loading more deals...</span>
                    </>
                  ) : (
                    <span>Load More Deals</span>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bottom Store Strip */}
      <section
        aria-label="Browse by Top Verified Stores"
        data-landmark="store-strip"
        className="w-full border-t border-[#e9ddc3]/80 bg-[#fdfaf1]"
      >
        <div className="max-w-[1072px] mx-auto px-4 sm:px-6 py-3 md:h-[58px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <span className="font-bold text-sm text-[#191917] tracking-tight shrink-0">
            Browse by Top Verified Stores
          </span>

          <div className="flex items-center gap-5 overflow-x-auto max-w-[calc(100vw-2rem)] md:max-w-none py-1">
            {FEATURED_STORES.map((store) => {
              const active = marketplaceFilter === store;
              return (
                <button
                  key={store}
                  type="button"
                  onClick={() => {
                    setMarketplaceFilter(active ? '' : store);
                    document.getElementById('picks-grid')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`shrink-0 px-2 py-1 rounded-lg transition-colors ${
                    active ? 'bg-[#f7f0dc] ring-1 ring-[#d4b872]' : 'hover:bg-[#f5f1e6]'
                  }`}
                >
                  <MarketplaceBadge marketplace={store} />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="store-view-all"
            onClick={() => {
              clearFilters();
              document.getElementById('picks-grid')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#d4b872] bg-[#f7f0dc] hover:bg-[#f1e5c4] text-[#191917] text-xs font-semibold transition-colors"
          >
            <span>View all stores</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Affiliate Disclosure Note */}
      <div className="max-w-[1072px] mx-auto px-4 sm:px-6 py-3">
        <div
          role="note"
          aria-label="Affiliate disclosure"
          className="flex items-start gap-2.5 px-4 py-2.5 rounded-xl bg-[#f7f2e5] border border-[#e9ddc3] text-xs text-[#5a5b56]"
        >
          <Info className="w-4 h-4 text-[#b29c62] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong className="text-[#191917]">Affiliate Disclosure:</strong> Dhrudhi Picks may earn a commission when you purchase through verified affiliate links, at no extra cost to you. Prices and offers are shown as last checked.
          </p>
        </div>
      </div>
    </div>
  );
}

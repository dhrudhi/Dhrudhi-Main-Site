'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BadgePercent,
  Baby,
  CookingPot,
  Footprints,
  Headphones,
  Info,
  LayoutGrid,
  Loader2,
  RefreshCw,
  SearchX,
  Shirt,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { DealFirestoreAdapter } from '@/lib/deals/dealRepository';
import { DEAL_GROUPS, groupForCategory, type DealGroup } from '@/lib/deals/dealGroups';
import DealCard, { type DealCardDeal } from './DealCard';
import MarketplaceBadge from './MarketplaceBadge';
import { usePicksSummary } from './PicksShell';

type CatalogStatus = 'loading' | 'ready' | 'unconfigured' | 'error';

interface PicksCatalogProps {
  adapter?: DealFirestoreAdapter;
  previewDeals?: DealCardDeal[];
  /**
   * Deals exported at build time (newest first). When given, the grid is rendered into the static
   * HTML and every filter runs on this list in the browser, with no Firestore reads.
   */
  initialDeals?: DealCardDeal[];
}

const GROUP_ICONS: Record<DealGroup, LucideIcon> = {
  Electronics: Headphones,
  Fashion: Shirt,
  Footwear: Footprints,
  'Home & Kitchen': CookingPot,
  Kids: Baby,
  More: ShoppingBag,
};

/** Same as DEFAULT_DEALS_PAGE_SIZE in dealRepository (not imported, to keep Firebase out of this bundle). */
const DEFAULT_DEALS_PAGE_SIZE = 24;

/** Firestore paging is loaded only when deals are fetched in the browser (not for the pre-rendered list). */
const loadPagination = () => import('@/lib/deals/dealPagination');

const FEATURED_STORES = ['Amazon', 'Flipkart', 'Myntra', 'AJIO', 'FirstCry', 'Croma'] as const;

function StripButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
        active
          ? 'bg-[#f7f0dc] border-[#b29c62] text-[#191917] shadow-xs'
          : 'bg-white/70 border-transparent text-[#3a3b37] hover:bg-white hover:border-[#e2d4b5]'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0 text-[#b29c62]" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export default function PicksCatalog({ adapter, previewDeals, initialDeals }: PicksCatalogProps = {}) {
  const summaryCtx = usePicksSummary();
  const setSummary = summaryCtx?.setSummary;
  const isPreviewMode = Boolean(previewDeals && previewDeals.length > 0);
  const isSnapshotMode = Boolean(initialDeals) && !isPreviewMode && !adapter;

  const [deals, setDeals] = useState<DealCardDeal[]>(() => (isSnapshotMode && initialDeals ? initialDeals : []));
  const [status, setStatus] = useState<CatalogStatus>(isSnapshotMode ? 'ready' : 'loading');
  const [visibleCount, setVisibleCount] = useState(DEFAULT_DEALS_PAGE_SIZE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<unknown | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const [marketplaceFilter, setMarketplaceFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [belowHeroVisible, setBelowHeroVisible] = useState(true);
  const gridSectionRef = useRef<HTMLElement | null>(null);

  // Below-hero scroll reveal (IntersectionObserver, no scroll listeners)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const el = gridSectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setBelowHeroVisible(true);
      return;
    }
    setBelowHeroVisible(false);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setBelowHeroVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [knownMarketplaces, setKnownMarketplaces] = useState<string[]>(() =>
    isSnapshotMode && initialDeals
      ? Array.from(new Set(initialDeals.map((d) => d.marketplace).filter((m): m is string => Boolean(m)))).sort(
          (a, b) => a.localeCompare(b),
        )
      : [],
  );

  const recordFacetOptions = useCallback((loaded: DealCardDeal[]) => {
    setKnownMarketplaces((prev) => {
      const set = new Set(prev);
      for (const d of loaded) {
        if (d.marketplace) set.add(d.marketplace);
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b));
    });
  }, []);

  const fetchInitial = useCallback(async () => {
    if (isSnapshotMode) {
      // Build-time snapshot: everything is already in the page; filters run locally.
      setVisibleCount(DEFAULT_DEALS_PAGE_SIZE);
      return;
    }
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
        if (categoryFilter && groupForCategory(d.category) !== categoryFilter) return false;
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

    const { loadDealsBatch } = await loadPagination();
    const res = await loadDealsBatch(
      {
        pageSize: DEFAULT_DEALS_PAGE_SIZE,
        marketplace: marketplaceFilter || undefined,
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
  }, [marketplaceFilter, recordFacetOptions, adapter, previewDeals, categoryFilter, isSnapshotMode]);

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
    if (isSnapshotMode) {
      setVisibleCount((n) => n + DEFAULT_DEALS_PAGE_SIZE);
      return;
    }
    if (!hasMore || loadingMore || nextCursor === null) {
      return;
    }
    setLoadingMore(true);
    setLoadMoreError(null);

    const { loadDealsBatch, mergeDealsWithoutDuplicates } = await loadPagination();
    const res = await loadDealsBatch(
      {
        pageSize: DEFAULT_DEALS_PAGE_SIZE,
        cursor: nextCursor,
        marketplace: marketplaceFilter || undefined,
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

  const hasActiveFilters = Boolean(marketplaceFilter || categoryFilter || featuredOnly || offersOnly);

  const clearFilters = () => {
    setMarketplaceFilter('');
    setCategoryFilter('');
    setFeaturedOnly(false);
    setOffersOnly(false);
  };

  const marketplaceOptions = useMemo(() => {
    const set = new Set(knownMarketplaces);
    if (marketplaceFilter) set.add(marketplaceFilter);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [knownMarketplaces, marketplaceFilter]);

  const categoryOptions: readonly DealGroup[] = DEAL_GROUPS;

  const hasFeaturedDeals = useMemo(
    () => deals.some((d) => Boolean(d.featured)),
    [deals],
  );

  const filteredDeals = useMemo(
    () =>
      deals.filter((d) => {
        if (isSnapshotMode && marketplaceFilter && d.marketplace !== marketplaceFilter) return false;
        if (categoryFilter && groupForCategory(d.category) !== categoryFilter) return false;
        if (featuredOnly && !d.featured) return false;
        if (offersOnly && !d.couponCode && !d.bankOfferText) return false;
        return true;
      }),
    [deals, featuredOnly, offersOnly, categoryFilter, marketplaceFilter, isSnapshotMode],
  );

  const visibleDeals = useMemo(
    () => (isSnapshotMode ? filteredDeals.slice(0, visibleCount) : filteredDeals),
    [filteredDeals, isSnapshotMode, visibleCount],
  );
  const showLoadMore = isSnapshotMode ? filteredDeals.length > visibleCount : hasMore;

  return (
    <div className="w-full">
      {/* Category filter strip (replaces the static trust strip) */}
      <section aria-label="Browse by category and store" className="picks-container pt-6 relative z-20">
        <div
          data-landmark="trust-strip"
          className="rounded-2xl border border-[#e9ddc3] shadow-xs overflow-hidden"
          style={{ background: 'linear-gradient(180deg, #fcfaf3 0%, #f5efe0 100%)' }}
        >
          {/* Category tabs: wrap onto rows, never scroll sideways */}
          <div className="px-3 py-2.5">
            <ul className="flex flex-wrap items-stretch justify-center gap-1.5">
              <li className="shrink-0">
                <StripButton
                  icon={LayoutGrid}
                  label="All Picks"
                  active={!categoryFilter && !featuredOnly && !offersOnly}
                  onClick={() => {
                    setCategoryFilter('');
                    setFeaturedOnly(false);
                    setOffersOnly(false);
                  }}
                />
              </li>
              {categoryOptions.map((cat) => {
                const icon = GROUP_ICONS[cat];
                const active = categoryFilter === cat;
                return (
                  <li key={cat} className="shrink-0">
                    <StripButton
                      icon={icon}
                      label={cat}
                      active={active}
                      onClick={() => {
                        setFeaturedOnly(false);
                        setCategoryFilter(active ? '' : cat);
                      }}
                    />
                  </li>
                );
              })}
              <li className="shrink-0">
                <StripButton
                  icon={BadgePercent}
                  label="Coupons & Offers"
                  active={offersOnly}
                  onClick={() => setOffersOnly((prev) => !prev)}
                />
              </li>
              {hasFeaturedDeals && (
                <li className="shrink-0">
                  <StripButton
                    icon={Sparkles}
                    label="Editorial Favorites"
                    active={featuredOnly}
                    onClick={() => setFeaturedOnly((prev) => !prev)}
                  />
                </li>
              )}
            </ul>
          </div>

          {/* Store filter: official logo files, plain text where no file exists (Amazon) */}
          <div
            role="group"
            aria-label="Filter by store"
            data-landmark="store-strip"
            className="border-t border-[#e9ddc3] px-3 py-2.5 flex flex-wrap items-center gap-2 min-w-0"
          >
            <span className="text-xs font-medium text-[#5a5b56] mr-1">Filter by store:</span>
            <button
              type="button"
              aria-pressed={!marketplaceFilter}
              onClick={() => setMarketplaceFilter('')}
              className={`h-9 px-3.5 inline-flex items-center rounded-xl border text-xs font-semibold transition-colors ${
                !marketplaceFilter
                  ? 'bg-[#f7f0dc] border-[#b29c62] text-[#191917]'
                  : 'bg-white/70 border-[#efe6cf] text-[#3a3b37] hover:bg-white hover:border-[#d4b872]'
              }`}
            >
              All Stores
            </button>
            {FEATURED_STORES.map((store) => {
              const active = marketplaceFilter === store;
              return (
                <button
                  key={store}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Show ${store} deals`}
                  onClick={() => setMarketplaceFilter(active ? '' : store)}
                  className={`h-9 px-3 inline-flex items-center justify-center rounded-xl border transition-colors ${
                    active
                      ? 'bg-[#f7f0dc] border-[#b29c62]'
                      : 'bg-white/70 border-[#efe6cf] hover:bg-white hover:border-[#d4b872]'
                  }`}
                >
                  <MarketplaceBadge marketplace={store} variant="strip" isPreview={isPreviewMode} />
                </button>
              );
            })}
            <button
              type="button"
              data-testid="store-view-all"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="ml-auto h-9 px-3.5 inline-flex items-center rounded-xl border border-[#e9ddc3] bg-white/60 text-xs font-semibold text-[#3a3b37] hover:bg-white disabled:opacity-50 disabled:cursor-default transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section
        ref={gridSectionRef}
        id="picks-grid"
        aria-label="Today's Top Collector Picks"
        className={`picks-reveal ${belowHeroVisible ? 'picks-reveal-visible' : 'picks-reveal-pending'} picks-container pt-9 pb-2 space-y-3.5 overflow-x-hidden`}
      >
        {/* Section Title + Category Chips */}
        <div
          data-landmark="section-header"
          className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:min-h-[40px] w-full min-w-0"
        >
          <h2 className="font-bold text-[24px] text-[#191917] tracking-[-0.02em] shrink-0">
            Today&apos;s Top Collector Picks
          </h2>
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
                offersOnly && 'Has coupon or bank offer',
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
              {visibleDeals.map((deal, idx) => (
                <div
                  key={deal.id}
                  className="picks-reveal"
                  style={{ transitionDelay: `${Math.min(idx, 7) * 60}ms` }}
                >
                  <DealCard deal={deal} isPreview={isPreviewMode} />
                </div>
              ))}
            </div>

            {loadMoreError && (
              <div className="rounded-xl bg-[#fef3e8] border border-[#f2d0a9] p-3.5 text-sm text-[#92661d] text-center">
                Could not load more deals: {loadMoreError}
              </div>
            )}

            {showLoadMore && (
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

      {/* Affiliate Disclosure Note */}
      <div className="picks-container py-3">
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

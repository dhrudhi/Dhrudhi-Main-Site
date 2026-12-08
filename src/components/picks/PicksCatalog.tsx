'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Info, Loader2, RefreshCw, SearchX, ShoppingBag } from 'lucide-react';
import { DEFAULT_DEALS_PAGE_SIZE, type DealFirestoreAdapter } from '@/lib/deals/dealRepository';
import { loadDealsBatch, mergeDealsWithoutDuplicates } from '@/lib/deals/dealPagination';
import type { PublicDeal } from '@/lib/deals/dealTypes';
import DealCard from './DealCard';

type CatalogStatus = 'loading' | 'ready' | 'unconfigured' | 'error';

interface PicksCatalogProps {
  adapter?: DealFirestoreAdapter;
}

export default function PicksCatalog({ adapter }: PicksCatalogProps = {}) {
  const [deals, setDeals] = useState<PublicDeal[]>([]);
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<unknown | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const [marketplaceFilter, setMarketplaceFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  const [knownMarketplaces, setKnownMarketplaces] = useState<string[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);

  const recordFacetOptions = useCallback((loaded: PublicDeal[]) => {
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
  }, [marketplaceFilter, categoryFilter, recordFacetOptions, adapter]);

  useEffect(() => {
    void fetchInitial();
  }, [fetchInitial]);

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

  const hasActiveFilters = Boolean(marketplaceFilter || categoryFilter);

  const clearFilters = () => {
    setMarketplaceFilter('');
    setCategoryFilter('');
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Intro */}
      <section className="space-y-4">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E9F0EB] text-[#244A37] text-xs font-semibold tracking-wide uppercase">
            Curated Indian Deals
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1B2620] tracking-tight">
            Dhrudhi Picks
          </h1>
          <p className="text-base text-[#4B5951] leading-relaxed">
            Verified price drops, coupon offers, and bank discounts from trusted Indian marketplaces, updated as deals are reviewed and published.
          </p>
        </div>

        {/* Affiliate Disclosure Banner */}
        <div
          role="note"
          aria-label="Affiliate disclosure"
          className="flex items-start gap-3 p-4 rounded-2xl bg-[#F1F5F2] border border-[#DCE5DE] text-xs sm:text-sm text-[#394A40]"
        >
          <Info className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Affiliate Disclosure:</strong> Dhrudhi Picks may earn a commission when you purchase through verified affiliate links on our deal pages, at no extra cost to you. Prices and offers are shown as last checked.
          </p>
        </div>
      </section>

      {/* Filters */}
      {(marketplaceOptions.length > 0 || categoryOptions.length > 0 || hasActiveFilters) && (
        <section
          aria-label="Deal filters"
          className="bg-white rounded-2xl border border-[#E5EBE6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-[#394A40]">
              <span className="font-medium">Marketplace</span>
              <select
                aria-label="Filter by marketplace"
                value={marketplaceFilter}
                onChange={(e) => setMarketplaceFilter(e.target.value)}
                className="rounded-xl border border-[#D4DFD7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1B2620] focus:outline-none focus:ring-2 focus:ring-[#2F5D46]"
              >
                <option value="">All Marketplaces</option>
                {marketplaceOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            {categoryOptions.length > 0 && (
              <label className="flex items-center gap-2 text-sm text-[#394A40]">
                <span className="font-medium">Category</span>
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-[#D4DFD7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1B2620] focus:outline-none focus:ring-2 focus:ring-[#2F5D46]"
                >
                  <option value="">All Categories</option>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#D4DFD7] text-xs font-semibold text-[#2F5D46] hover:bg-[#E9F0EB] transition-colors"
            >
              Clear filters
            </button>
          )}
        </section>
      )}

      {/* Initial Loading State */}
      {status === 'loading' && (
        <section aria-busy="true" aria-label="Loading deals">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E5EBE6] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EEF2EE]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-[#E5EBE6] rounded" />
                  <div className="h-5 w-4/5 bg-[#E5EBE6] rounded" />
                  <div className="h-6 w-28 bg-[#DCE5DE] rounded" />
                  <div className="pt-3 border-t border-[#F0F3F0] flex justify-between items-center">
                    <div className="h-3 w-28 bg-[#E5EBE6] rounded" />
                    <div className="h-8 w-24 bg-[#DCE5DE] rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Unconfigured Firebase State */}
      {status === 'unconfigured' && (
        <section className="bg-white rounded-2xl border border-[#E5EBE6] p-8 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E9F0EB] text-[#2F5D46] flex items-center justify-center mx-auto">
            <Info className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-[#1B2620]">
            Live deals feed is not configured
          </h2>
          <p className="text-sm text-[#4B5951] max-w-md mx-auto">
            {errorMessage ?? 'Firebase client settings are not available in this environment yet.'}
          </p>
        </section>
      )}

      {/* Error State */}
      {status === 'error' && (
        <section
          role="alert"
          className="bg-white rounded-2xl border border-[#E8D4D4] p-8 sm:p-12 text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F2] text-[#9B2C2C] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-[#1B2620]">
              Unable to load deals right now
            </h2>
            <p className="text-sm text-[#4B5951] max-w-md mx-auto">
              {errorMessage ?? 'Please check your connection and try again.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchInitial()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F5D46] hover:bg-[#244937] text-white text-sm font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </section>
      )}

      {/* Empty State (no filters) */}
      {status === 'ready' && deals.length === 0 && !hasActiveFilters && (
        <section className="bg-white rounded-2xl border border-[#E5EBE6] p-8 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E9F0EB] text-[#2F5D46] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-[#1B2620]">
            No published deals right now
          </h2>
          <p className="text-sm text-[#4B5951] max-w-md mx-auto">
            Freshly verified deals will appear here automatically as soon as they are published.
          </p>
        </section>
      )}

      {/* No-Results State (filters active) */}
      {status === 'ready' && deals.length === 0 && hasActiveFilters && (
        <section className="bg-white rounded-2xl border border-[#E5EBE6] p-8 sm:p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E9F0EB] text-[#2F5D46] flex items-center justify-center mx-auto">
            <SearchX className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-[#1B2620]">
              No matching deals found
            </h2>
            <p className="text-sm text-[#4B5951] max-w-md mx-auto">
              Try clearing or changing your marketplace and category filters.
            </p>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F5D46] hover:bg-[#244937] text-white text-sm font-semibold transition-colors"
          >
            Clear filters
          </button>
        </section>
      )}

      {/* Deals Grid + Load More */}
      {status === 'ready' && deals.length > 0 && (
        <section aria-label="Published deals" className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {deals.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>

          {loadMoreError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FDF2F2] border border-[#E8D4D4] text-sm text-[#9B2C2C] text-center"
            >
              Unable to load more deals: {loadMoreError}
            </div>
          )}

          {hasMore && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => void handleLoadMore()}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-[#C9D7CD] hover:border-[#2F5D46] hover:bg-[#E9F0EB]/50 text-[#1B2620] text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#2F5D46]" aria-hidden="true" />
                    <span>Loading more deals...</span>
                  </>
                ) : (
                  <span>Load More Deals</span>
                )}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

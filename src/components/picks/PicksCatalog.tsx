'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Backpack,
  BadgePercent,
  Baby,
  CookingPot,
  Footprints,
  Headphones,
  Info,
  Laptop,
  LayoutGrid,
  Loader2,
  RefreshCw,
  SearchX,
  Shirt,
  ShoppingBag,
  Sparkles,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { DEFAULT_DEALS_PAGE_SIZE, type DealFirestoreAdapter } from '@/lib/deals/dealRepository';
import { loadDealsBatch, mergeDealsWithoutDuplicates } from '@/lib/deals/dealPagination';
import DealCard, { type DealCardDeal } from './DealCard';
import MarketplaceBadge from './MarketplaceBadge';
import { usePicksSummary } from './PicksShell';

type CatalogStatus = 'loading' | 'ready' | 'unconfigured' | 'error';

interface PicksCatalogProps {
  adapter?: DealFirestoreAdapter;
  previewDeals?: DealCardDeal[];
}

// Categories the collector assigns, shown even before a deal exists so visitors can see what is covered.
const CATEGORY_STRIP: ReadonlyArray<{ name: string; icon: LucideIcon }> = [
  { name: 'Electronics & Audio', icon: Headphones },
  { name: 'Computers & Storage', icon: Laptop },
  { name: 'Smartwatches & Wearables', icon: Watch },
  { name: 'Apparel & Fashion', icon: Shirt },
  { name: 'Footwear', icon: Footprints },
  { name: 'Bags & Luggage', icon: Backpack },
  { name: 'Beauty & Personal Care', icon: Sparkles },
  { name: 'Home & Kitchen', icon: CookingPot },
  { name: 'Kids', icon: Baby },
];

const FEATURED_STORES = ['Amazon', 'Flipkart', 'Myntra', 'AJIO', 'FirstCry', 'Croma'] as const;

const HERO_PARTICLES = [
  { left: '8%', bottom: '10%', size: 8, delay: '0s', dur: '11s', mobile: true },
  { left: '16%', bottom: '22%', size: 6, delay: '-2.5s', dur: '9.5s', mobile: true },
  { left: '25%', bottom: '6%', size: 10, delay: '-4s', dur: '12s', mobile: false },
  { left: '34%', bottom: '18%', size: 7, delay: '-1.2s', dur: '10s', mobile: true },
  { left: '42%', bottom: '12%', size: 5, delay: '-6s', dur: '9s', mobile: false },
  { left: '48%', bottom: '25%', size: 9, delay: '-3.1s', dur: '11.5s', mobile: false },
  { left: '55%', bottom: '8%', size: 6, delay: '-5.4s', dur: '10.5s', mobile: true },
  { left: '63%', bottom: '16%', size: 8, delay: '-0.8s', dur: '12.5s', mobile: false },
  { left: '71%', bottom: '10%', size: 7, delay: '-7.2s', dur: '9.8s', mobile: true },
  { left: '78%', bottom: '20%', size: 10, delay: '-2s', dur: '11.2s', mobile: false },
  { left: '84%', bottom: '6%', size: 6, delay: '-4.8s', dur: '10.2s', mobile: true },
  { left: '89%', bottom: '15%', size: 8, delay: '-6.5s', dur: '12s', mobile: false },
  { left: '93%', bottom: '24%', size: 5, delay: '-1.8s', dur: '9.2s', mobile: false },
  { left: '52%', bottom: '4%', size: 7, delay: '-8.1s', dur: '10.8s', mobile: false },
] as const;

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

export default function PicksCatalog({ adapter, previewDeals }: PicksCatalogProps = {}) {
  const summaryCtx = usePicksSummary();
  const setSummary = summaryCtx?.setSummary;
  const isPreviewMode = Boolean(previewDeals && previewDeals.length > 0);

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
  const [offersOnly, setOffersOnly] = useState(false);
  const [heroPaused, setHeroPaused] = useState(false);
  const [belowHeroVisible, setBelowHeroVisible] = useState(true);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);
  const glowARef = useRef<HTMLDivElement | null>(null);
  const glowBRef = useRef<HTMLDivElement | null>(null);
  const gridSectionRef = useRef<HTMLElement | null>(null);

  // Pause hero looping animations when off-screen or tab hidden; rAF pointer parallax on fine pointers
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let heroInView = true;
    const updatePaused = () => {
      setHeroPaused(document.hidden || !heroInView);
    };
    document.addEventListener('visibilitychange', updatePaused);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && heroSectionRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          heroInView = entries[0]?.isIntersecting ?? true;
          updatePaused();
        },
        { threshold: 0.05 },
      );
      io.observe(heroSectionRef.current);
    }

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const el = heroSectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      targetX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      targetY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          if (heroParallaxRef.current) {
            heroParallaxRef.current.style.transform = `translate3d(${(targetX * 10).toFixed(1)}px, ${(targetY * 10).toFixed(1)}px, 0)`;
          }
          if (glowARef.current) {
            glowARef.current.style.transform = `translate3d(${(-targetX * 16).toFixed(1)}px, ${(-targetY * 16).toFixed(1)}px, 0)`;
          }
          if (glowBRef.current) {
            glowBRef.current.style.transform = `translate3d(${(-targetX * 12).toFixed(1)}px, ${(-targetY * 12).toFixed(1)}px, 0)`;
          }
        });
      }
    };

    const heroEl = heroSectionRef.current;
    if (isFinePointer && heroEl) {
      heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      document.removeEventListener('visibilitychange', updatePaused);
      io?.disconnect();
      if (isFinePointer && heroEl) {
        heroEl.removeEventListener('pointermove', onPointerMove);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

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

  const [knownMarketplaces, setKnownMarketplaces] = useState<string[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);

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

  // Fixed collector categories first (stable order), then any other category seen in loaded deals.
  const categoryOptions = useMemo(() => {
    const fixed = CATEGORY_STRIP.map((c) => c.name);
    const extras = new Set(knownCategories);
    if (categoryFilter) extras.add(categoryFilter);
    for (const name of fixed) extras.delete(name);
    return [...fixed, ...Array.from(extras).sort((x, y) => x.localeCompare(y))];
  }, [knownCategories, categoryFilter]);

  const hasFeaturedDeals = useMemo(
    () => deals.some((d) => Boolean(d.featured)),
    [deals],
  );

  const visibleDeals = useMemo(
    () =>
      deals.filter((d) => {
        if (featuredOnly && !d.featured) return false;
        if (offersOnly && !d.couponCode && !d.bankOfferText) return false;
        return true;
      }),
    [deals, featuredOnly, offersOnly],
  );

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section
        ref={heroSectionRef}
        aria-label="Featured introduction"
        className={`relative w-full overflow-hidden ${heroPaused ? 'picks-motion-paused' : ''}`}
        style={{
          background:
            'linear-gradient(180deg, #fcfbf6 0%, #ede8dc 62%, rgba(237,232,220,0.5) 82%, #fcfbf6 100%)',
        }}
      >
        {/* Radial drifting gold glows */}
        <div
          ref={glowARef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-[12%] w-[420px] h-[320px] rounded-full blur-3xl opacity-55"
          style={{
            background: 'radial-gradient(circle, rgba(228,194,107,0.34) 0%, transparent 70%)',
          }}
        >
          <div className="picks-glow-a w-full h-full rounded-full" />
        </div>
        <div
          ref={glowBRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-[8%] w-[460px] h-[340px] rounded-full blur-3xl opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(178,156,98,0.28) 0%, transparent 70%)',
          }}
        >
          <div className="picks-glow-b w-full h-full rounded-full" />
        </div>

        {/* Static inline SVG grain overlay (~3.5% opacity) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.035]"
        >
          <filter id="picks-hero-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#picks-hero-grain)" />
        </svg>

        {/* Upward drifting gold particles (14 desktop, 6 mobile) */}
        <div aria-hidden="true" className="picks-particles-layer absolute inset-0 overflow-hidden">
          {HERO_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className={`picks-particle ${p.mobile ? 'block' : 'hidden md:block'}`}
              style={{
                left: p.left,
                bottom: p.bottom,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 picks-container pt-2 pb-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          <div className="md:col-span-6 space-y-2.5 min-w-0">
            <h1
              data-landmark="hero-headline"
              className="picks-serif font-bold text-[34px] sm:text-[40px] md:text-[44px] leading-[1.06] tracking-[-0.02em] text-[#191917]"
            >
              <span className="picks-stagger-1 inline-block">
                Deals worth{' '}
                <em className="picks-gold-shimmer relative inline-block italic text-[#a5905b]">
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
                      className="picks-brush-path"
                    />
                  </svg>
                </em>
              </span>
              <br />
              <span className="picks-stagger-2 inline-block">Handpicked daily.</span>
            </h1>

            <p
              data-landmark="hero-subtext"
              className="picks-stagger-3 text-[15px] text-[#5a5b56] leading-relaxed max-w-md"
            >
              Handpicked deals from trusted Indian marketplaces. Every price shows when we last checked it.
            </p>

            <div className="picks-stagger-4 pt-2">
              <a
                href="#picks-grid"
                data-landmark="hero-cta"
                className="picks-btn-ripple picks-cta-pulse inline-flex items-center gap-2.5 px-6 h-[42px] rounded-xl bg-[#1b6d56] hover:bg-[#164f3c] text-white text-[14px] font-semibold shadow-sm"
              >
                <span>Explore Today&apos;s Drops</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="md:col-span-6 flex justify-center md:justify-end min-w-0">
            <div ref={heroParallaxRef} className="relative w-full max-w-[40rem] lg:w-[125%] lg:max-w-none lg:-mr-[8%] shrink-0">
              <div className="picks-hero-float picks-hero-sweep relative overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/picks/hero-crop-960.webp"
                  srcSet="/picks/hero-crop-640.webp 640w, /picks/hero-crop-960.webp 960w, /picks/hero-crop-1320.webp 1320w"
                  sizes="(max-width: 767px) 92vw, 40rem"
                  alt="Curated products including a laptop, wireless headphones, smartwatch, handbag, sunglasses, camera, and espresso maker displayed on marble and gold-rimmed pedestals"
                  width={920}
                  height={615}
                  fetchPriority="high"
                  decoding="async"
                  className="picks-hero-mask w-full h-auto object-contain mix-blend-multiply"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category filter strip (replaces the static trust strip) */}
      <section aria-label="Browse by category" className="picks-container -mt-6 relative z-20">
        <div
          data-landmark="trust-strip"
          className="rounded-2xl border border-[#e9ddc3] shadow-xs px-3 py-2.5"
          style={{ background: 'linear-gradient(180deg, #fcfaf3 0%, #f5efe0 100%)' }}
        >
          <ul className="flex items-stretch gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]">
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
              const icon = CATEGORY_STRIP.find((c) => c.name === cat)?.icon ?? ShoppingBag;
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
                label="Coupons & bank offers"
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
        aria-label="Shop by marketplace"
        data-landmark="store-strip"
        className="w-full border-t border-[#e9ddc3]/80 bg-[#fdfaf1]"
      >
        <div className="picks-container py-3 md:h-[58px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <span className="font-bold text-sm text-[#191917] tracking-tight shrink-0">
            Shop by marketplace
          </span>

          <div className="flex items-center gap-3 md:gap-4 overflow-x-auto md:overflow-visible max-w-[calc(100vw-2rem)] md:max-w-none py-1">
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
                  className={`shrink-0 px-1.5 py-1 rounded-lg transition-colors ${
                    active ? 'bg-[#f7f0dc] ring-1 ring-[#d4b872]' : 'hover:bg-[#f5f1e6]'
                  }`}
                >
                  <MarketplaceBadge
                    marketplace={store}
                    variant="strip"
                    isPreview={isPreviewMode}
                  />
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

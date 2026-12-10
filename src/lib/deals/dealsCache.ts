import type { PublicDeal } from './dealTypes';
import { isDealExpired } from './dealValidation';

/**
 * Short-lived browser cache for the FIRST page of /picks deals.
 *
 * Why: every page load otherwise reads up to ~25 Firestore documents. Repeat visits
 * and refreshes inside the TTL now cost zero reads. Nothing here touches the server,
 * Cloud Functions or Firestore rules.
 *
 * Trade-off: a newly published or unpublished deal can take up to 5 minutes to show up
 * for a visitor who already loaded the page. Add `?fresh=1` to the URL to bypass it.
 */
export const DEALS_CACHE_TTL_MS = 5 * 60 * 1000;
const KEY_PREFIX = 'dhrudhi_picks_deals_v1:';

export interface CachedFirstPage {
  deals: PublicDeal[];
  hasMore: boolean;
  skippedCount: number;
  /** `publishedAt` of the last deal: a plain value Firestore's startAfter() accepts, so "Load more" still works. */
  cursorValue: string | null;
}

interface StoredEntry extends CachedFirstPage {
  savedAt: number;
}

export function getDealsCacheStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null; // storage blocked (private mode, disabled cookies)
  }
}

export function dealsCacheKey(options: { pageSize: number; marketplace?: string; category?: string }): string {
  return `${KEY_PREFIX}${options.pageSize}|${options.marketplace ?? ''}|${options.category ?? ''}`;
}

/** Cache is skipped for local emulator work and when the URL asks for fresh data. */
export function isDealsCacheDisabled(search: string | undefined = typeof window !== 'undefined' ? window.location.search : ''): boolean {
  if (process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST) return true;
  return new URLSearchParams(search ?? '').get('fresh') === '1';
}

export function readDealsCache(
  key: string,
  nowMs: number = Date.now(),
  storage: Storage | null = getDealsCacheStorage(),
): CachedFirstPage | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Partial<StoredEntry>;
    if (
      typeof entry.savedAt !== 'number' ||
      !Array.isArray(entry.deals) ||
      typeof entry.hasMore !== 'boolean' ||
      typeof entry.skippedCount !== 'number'
    ) {
      storage.removeItem(key);
      return null;
    }
    const age = nowMs - entry.savedAt;
    if (age < 0 || age >= DEALS_CACHE_TTL_MS) {
      storage.removeItem(key);
      return null;
    }
    const now = new Date(nowMs);
    // A deal can expire while it sits in the cache: never show it.
    const deals = (entry.deals as PublicDeal[]).filter((deal) => !isDealExpired(deal.expiresAt, now));
    return {
      deals,
      hasMore: entry.hasMore,
      skippedCount: entry.skippedCount,
      cursorValue: typeof entry.cursorValue === 'string' ? entry.cursorValue : null,
    };
  } catch {
    return null;
  }
}

export function writeDealsCache(
  key: string,
  page: CachedFirstPage,
  nowMs: number = Date.now(),
  storage: Storage | null = getDealsCacheStorage(),
): void {
  if (!storage) return;
  // "Load more" needs a cursor; without one the page would be a dead end, so don't cache it.
  if (page.hasMore && page.cursorValue === null) return;
  try {
    const entry: StoredEntry = { ...page, savedAt: nowMs };
    storage.setItem(key, JSON.stringify(entry));
  } catch {
    // quota exceeded or storage unavailable: caching is best-effort
  }
}

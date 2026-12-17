/**
 * Build-time access to the /picks data (server components and static route handlers only).
 * Reads .picks-data/snapshot.json written by scripts/picks/fetch-deals.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { DealGroup } from './dealGroups';
import { getDisplayPrice } from './dealFormatters';
import { dealCheckedAt, dealGroup, storeSlug } from './dealSeo';
import type { PublicDeal } from './dealTypes';
import { buildDealsIndex, type DealsIndex, type DealsIndexEntry, type PicksSnapshotFile } from './picksLifecycle';

export interface PicksData {
  /** false when no snapshot exists (offline build): pages fall back to loading deals in the browser. */
  available: boolean;
  generatedAt: string;
  index: DealsIndex;
  live: DealsIndexEntry[];
  gone: DealsIndexEntry[];
}

let cached: PicksData | null = null;

export function loadPicksData(): PicksData {
  if (cached) return cached;
  const file = path.join(process.cwd(), '.picks-data', 'snapshot.json');
  let snapshot: PicksSnapshotFile | null = null;
  if (fs.existsSync(file)) {
    snapshot = JSON.parse(fs.readFileSync(file, 'utf8')) as PicksSnapshotFile;
  }
  const generatedAt = snapshot?.generatedAt ?? new Date(0).toISOString();
  const available = Boolean(snapshot && snapshot.source !== 'skipped');
  const index = available && snapshot
    ? buildDealsIndex(snapshot, new Date(generatedAt))
    : { version: 1 as const, generatedAt, deals: [] };
  cached = {
    available,
    generatedAt,
    index,
    live: index.deals.filter((d) => d.state === 'live'),
    gone: index.deals.filter((d) => d.state === 'gone'),
  };
  return cached;
}

export type CardDeal = PublicDeal & { pagePath?: string };

/**
 * Only deals with a price get a pre-rendered page (a deal page must show a price and carry a
 * valid Offer). Price-less deals stay in the grids and keep the runtime /picks/deal/?id= page.
 */
export function hasDealPage(entry: DealsIndexEntry): boolean {
  return getDisplayPrice(entry.deal) !== null;
}

export function dealPageEntries(data: PicksData): DealsIndexEntry[] {
  return data.index.deals.filter(hasDealPage);
}

/** Card props for the client grid, trimmed to what DealCard renders. */
export function toCardDeal(entry: DealsIndexEntry): CardDeal {
  return {
    ...entry.deal,
    imageGallery: [],
    productUrl: null,
    ...(hasDealPage(entry) ? { pagePath: entry.path } : {}),
  };
}

export function liveInGroup(data: PicksData, group: DealGroup): DealsIndexEntry[] {
  return data.live.filter((e) => dealGroup(e.deal) === group);
}

export function liveInStore(data: PicksData, slug: string): DealsIndexEntry[] {
  return data.live.filter((e) => e.deal.marketplace && storeSlug(e.deal.marketplace) === slug);
}

export function storesWithDeals(data: PicksData): { slug: string; name: string }[] {
  const map = new Map<string, string>();
  for (const e of data.live) {
    if (e.deal.marketplace) map.set(storeSlug(e.deal.marketplace), e.deal.marketplace);
  }
  return Array.from(map, ([slug, name]) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name));
}

export function latestCheckedAt(entries: DealsIndexEntry[]): string | null {
  let best: string | null = null;
  for (const e of entries) {
    const ts = dealCheckedAt(e.deal);
    if (!best || Date.parse(ts) > Date.parse(best)) best = ts;
  }
  return best;
}

/** Up to `limit` live deals from the same group (excluding `excludeDealId`), newest first, topped up from all live deals. */
export function similarLiveDeals(data: PicksData, group: DealGroup, excludeDealId: number, limit = 4): DealsIndexEntry[] {
  const same = data.live.filter((e) => e.dealId !== excludeDealId && dealGroup(e.deal) === group);
  if (same.length >= limit) return same.slice(0, limit);
  const rest = data.live.filter((e) => e.dealId !== excludeDealId && dealGroup(e.deal) !== group);
  return [...same, ...rest].slice(0, limit);
}

/** Header summary computed the same way PicksCatalog does (count and newest checked time). */
export function picksSummary(data: PicksData): { liveCount: number; lastUpdatedAt: string | null } {
  let latest: string | null = null;
  let latestMs = -1;
  for (const e of data.live) {
    const ts = e.deal.sourceUpdatedAt ?? e.deal.publishedAt ?? e.deal.updatedAt;
    const ms = Date.parse(ts);
    if (Number.isFinite(ms) && ms > latestMs) {
      latestMs = ms;
      latest = ts;
    }
  }
  return { liveCount: Math.min(data.live.length, 120), lastUpdatedAt: latest };
}

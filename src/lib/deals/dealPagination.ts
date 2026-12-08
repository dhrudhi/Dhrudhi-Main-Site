import {
  DEFAULT_DEALS_PAGE_SIZE,
  fetchPublishedDealsPage,
  type DealFirestoreAdapter,
} from './dealRepository';
import type { PublicDeal, PublishedDealsQueryOptions } from './dealTypes';

export const MAX_EMPTY_VALIDATION_PAGE_HOPS = 3;

export function mergeDealsWithoutDuplicates(
  existing: PublicDeal[],
  incoming: PublicDeal[],
): PublicDeal[] {
  if (existing.length === 0) {
    return incoming;
  }
  const seen = new Set(existing.map((d) => d.id));
  const merged = [...existing];
  for (const deal of incoming) {
    if (!seen.has(deal.id)) {
      seen.add(deal.id);
      merged.push(deal);
    }
  }
  return merged;
}

export type LoadDealsBatchResult =
  | {
      ok: true;
      deals: PublicDeal[];
      nextCursor: unknown | null;
      hasMore: boolean;
      skippedCount: number;
    }
  | {
      ok: false;
      errorCode: 'not_configured' | 'firestore_error';
      message: string;
    };

/**
 * Fetches a page of deals and advances past pages where validation filtered out
 * all records (e.g. expired or malformed docs) while keeping cursor progression intact.
 */
export async function loadDealsBatch(
  options: PublishedDealsQueryOptions,
  adapter?: DealFirestoreAdapter,
  now?: Date,
): Promise<LoadDealsBatchResult> {
  let cursor = options.cursor;
  let hops = 0;
  let totalSkipped = 0;

  while (hops < MAX_EMPTY_VALIDATION_PAGE_HOPS) {
    const res = await fetchPublishedDealsPage(
      {
        pageSize: options.pageSize ?? DEFAULT_DEALS_PAGE_SIZE,
        cursor,
        marketplace: options.marketplace,
        category: options.category,
      },
      adapter,
      now,
    );

    if (!res.ok) {
      return res;
    }

    totalSkipped += res.skippedCount;

    if (res.deals.length > 0 || !res.hasMore || res.nextCursor === null) {
      return {
        ok: true,
        deals: res.deals,
        nextCursor: res.nextCursor,
        hasMore: res.hasMore,
        skippedCount: totalSkipped,
      };
    }

    cursor = res.nextCursor;
    hops += 1;
  }

  return {
    ok: true,
    deals: [],
    nextCursor: cursor ?? null,
    hasMore: cursor !== undefined && cursor !== null,
    skippedCount: totalSkipped,
  };
}

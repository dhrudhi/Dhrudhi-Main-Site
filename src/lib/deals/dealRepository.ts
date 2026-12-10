import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type QueryConstraint,
} from 'firebase/firestore';
import { getFirestoreDb } from '../firebase/firestore';
import type {
  PublicDeal,
  PublishedDealByIdResult,
  PublishedDealsPageResult,
  PublishedDealsQueryOptions,
} from './dealTypes';
import { isValidDocumentId, validatePublicDealDocument } from './dealValidation';
import {
  dealsCacheKey,
  isDealsCacheDisabled,
  readDealsCache,
  writeDealsCache,
} from './dealsCache';

export const PUBLISHED_DEALS_COLLECTION = 'publishedDeals';
export const DEFAULT_DEALS_PAGE_SIZE = 24;
export const MAX_DEALS_PAGE_SIZE = 49;

export interface RawDealSnapshot {
  id: string;
  exists: boolean;
  data: unknown;
  cursor: unknown;
}

export interface DealFirestoreAdapter {
  isConfigured: () => boolean;
  queryPublishedDeals: (options: {
    limitCount: number;
    cursor?: unknown;
    marketplace?: string;
    category?: string;
  }) => Promise<RawDealSnapshot[]>;
  getDealById: (id: string) => Promise<RawDealSnapshot>;
}

const defaultFirestoreAdapter: DealFirestoreAdapter = {
  isConfigured: () => getFirestoreDb() !== null,

  async queryPublishedDeals({ limitCount, cursor, marketplace, category }) {
    const db = getFirestoreDb();
    if (!db) {
      throw new Error('Firestore is not configured.');
    }

    const constraints: QueryConstraint[] = [
      where('status', '==', 'PUBLISHED'),
    ];

    if (marketplace) {
      constraints.push(where('marketplace', '==', marketplace));
    }
    if (category) {
      constraints.push(where('category', '==', category));
    }

    constraints.push(orderBy('publishedAt', 'desc'));

    if (cursor !== undefined && cursor !== null) {
      constraints.push(startAfter(cursor));
    }

    constraints.push(limit(limitCount));

    const q = query(collection(db, PUBLISHED_DEALS_COLLECTION), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      exists: docSnap.exists(),
      data: docSnap.data(),
      cursor: docSnap,
    }));
  },

  async getDealById(id: string) {
    const db = getFirestoreDb();
    if (!db) {
      throw new Error('Firestore is not configured.');
    }

    const ref = doc(db, PUBLISHED_DEALS_COLLECTION, id);
    const docSnap = await getDoc(ref);

    return {
      id: docSnap.id,
      exists: docSnap.exists(),
      data: docSnap.exists() ? docSnap.data() : null,
      cursor: docSnap,
    };
  },
};

function clampPageSize(pageSize?: number): number {
  if (typeof pageSize !== 'number' || !Number.isFinite(pageSize) || pageSize <= 0) {
    return DEFAULT_DEALS_PAGE_SIZE;
  }
  return Math.min(Math.floor(pageSize), MAX_DEALS_PAGE_SIZE);
}

/**
 * Fetches a bounded page of valid, published, non-expired deals ordered by `publishedAt` desc.
 */
export async function fetchPublishedDealsPage(
  options: PublishedDealsQueryOptions = {},
  adapter: DealFirestoreAdapter = defaultFirestoreAdapter,
  now: Date = new Date(),
): Promise<PublishedDealsPageResult> {
  if (!adapter.isConfigured()) {
    return {
      ok: false,
      errorCode: 'not_configured',
      message: 'Deals service is not configured yet.',
    };
  }

  const pageSize = clampPageSize(options.pageSize);
  const marketplace = options.marketplace?.trim() || undefined;
  const category = options.category?.trim() || undefined;

  // Browser cache for the first page only (saves Firestore reads on refreshes).
  const cacheable =
    adapter === defaultFirestoreAdapter &&
    (options.cursor === undefined || options.cursor === null) &&
    !isDealsCacheDisabled();
  const cacheKey = dealsCacheKey({ pageSize, marketplace, category });
  if (cacheable) {
    const hit = readDealsCache(cacheKey);
    if (hit) {
      return {
        ok: true,
        deals: hit.deals,
        nextCursor: hit.hasMore ? hit.cursorValue : null,
        hasMore: hit.hasMore,
        skippedCount: hit.skippedCount,
      };
    }
  }

  try {
    const snapshots = await adapter.queryPublishedDeals({
      limitCount: pageSize + 1,
      cursor: options.cursor,
      marketplace,
      category,
    });

    const hasMore = snapshots.length > pageSize;
    const pageSnapshots = hasMore ? snapshots.slice(0, pageSize) : snapshots;

    const deals: PublicDeal[] = [];
    let skippedCount = 0;

    for (const snap of pageSnapshots) {
      const result = validatePublicDealDocument(snap.id, snap.data, { now });
      if (result.valid) {
        deals.push(result.deal);
      } else {
        skippedCount += 1;
      }
    }

    const lastSnapshot = pageSnapshots.length > 0 ? pageSnapshots[pageSnapshots.length - 1] : null;
    const nextCursor = hasMore && lastSnapshot ? lastSnapshot.cursor : null;

    if (cacheable) {
      const lastPublishedAt = (lastSnapshot?.data as { publishedAt?: unknown } | null | undefined)?.publishedAt;
      writeDealsCache(cacheKey, {
        deals,
        hasMore,
        skippedCount,
        cursorValue: typeof lastPublishedAt === 'string' ? lastPublishedAt : null,
      });
    }

    return {
      ok: true,
      deals,
      nextCursor,
      hasMore,
      skippedCount,
    };
  } catch (error) {
    return {
      ok: false,
      errorCode: 'firestore_error',
      message: error instanceof Error ? error.message : 'Unable to load published deals.',
    };
  }
}

/**
 * Fetches and validates a single published deal by its Firestore document ID (`doc.id`).
 */
export async function fetchPublishedDealById(
  id: string,
  adapter: DealFirestoreAdapter = defaultFirestoreAdapter,
  now: Date = new Date(),
): Promise<PublishedDealByIdResult> {
  if (!isValidDocumentId(id)) {
    return { status: 'invalid' };
  }

  if (!adapter.isConfigured()) {
    return {
      status: 'not_configured',
      message: 'Deals service is not configured yet.',
    };
  }

  try {
    const snap = await adapter.getDealById(id);
    if (!snap.exists || !snap.data) {
      return { status: 'not_found' };
    }

    const validation = validatePublicDealDocument(snap.id, snap.data, { now });
    if (validation.valid) {
      return { status: 'found', deal: validation.deal };
    }

    const rawStatus = (snap.data as { status?: unknown }).status;
    if (validation.reason === 'unpublished' || rawStatus === 'EXPIRED') {
      return { status: 'unavailable' };
    }
    if (validation.reason === 'expired') {
      return { status: 'expired' };
    }
    return { status: 'invalid' };
  } catch (error) {
    const errorCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code?: unknown }).code
        : undefined;
    if (errorCode === 'permission-denied') {
      return { status: 'unavailable' };
    }
    return {
      status: 'error',
      message: 'Unable to load deal details.',
    };
  }
}

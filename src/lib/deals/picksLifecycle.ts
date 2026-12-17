/**
 * Turns the build-time Firestore export plus the previous build's deals index into the set of
 * pages to render. Pure and deterministic for a given input and `now`.
 *
 * - live:  PUBLISHED, valid and not past expiresAt right now. Indexable.
 * - gone:  was live in an earlier build and no longer is (unpublished, expired, out of stock).
 *          Page kept GONE_RETENTION_DAYS with a "No longer available" banner and noindex,
 *          then dropped. Its last price is only ever shown as "last seen".
 */
import { buildDealPath, GONE_RETENTION_DAYS } from './dealSeo';
import type { PublicDeal } from './dealTypes';
import { validatePublicDealDocument } from './dealValidation';

export interface RawSnapshotDoc {
  id: string;
  data: unknown;
}

export interface DealsIndexEntry {
  dealId: number;
  id: string;
  path: string;
  state: 'live' | 'gone';
  firstSeenAt: string;
  lastSeenAt: string;
  goneSince: string | null;
  deal: PublicDeal;
}

export interface DealsIndex {
  version: 1;
  generatedAt: string;
  deals: DealsIndexEntry[];
}

export interface PicksSnapshotFile {
  generatedAt: string;
  source: 'firestore' | 'fixture' | 'skipped';
  docs: RawSnapshotDoc[];
  previous: DealsIndex | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function isPreviousEntry(value: unknown): value is DealsIndexEntry {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<DealsIndexEntry>;
  return (
    typeof v.dealId === 'number' &&
    typeof v.path === 'string' &&
    v.path.startsWith('/picks/deal/') &&
    (v.state === 'live' || v.state === 'gone') &&
    typeof v.lastSeenAt === 'string' &&
    !!v.deal &&
    typeof v.deal === 'object' &&
    typeof (v.deal as PublicDeal).title === 'string'
  );
}

export function buildDealsIndex(snapshot: Pick<PicksSnapshotFile, 'docs' | 'previous'>, now: Date): DealsIndex {
  const nowIso = now.toISOString();
  const previousEntries = (snapshot.previous?.deals ?? []).filter(isPreviousEntry);
  const previousByDealId = new Map(previousEntries.map((e) => [e.dealId, e]));

  // 1. Live deals, one per collector deal (newest publication wins).
  const liveByDealId = new Map<number, PublicDeal>();
  for (const doc of snapshot.docs) {
    const result = validatePublicDealDocument(doc.id, doc.data, { now });
    if (!result.valid) continue;
    const existing = liveByDealId.get(result.deal.dealId);
    if (!existing || Date.parse(result.deal.publishedAt) > Date.parse(existing.publishedAt)) {
      liveByDealId.set(result.deal.dealId, result.deal);
    }
  }

  const entries: DealsIndexEntry[] = [];
  const usedPaths = new Set<string>();

  for (const deal of liveByDealId.values()) {
    const prev = previousByDealId.get(deal.dealId);
    // Keep a deal's URL stable once published, even if its title is edited later.
    const path = prev?.path ?? buildDealPath(deal);
    usedPaths.add(path);
    entries.push({
      dealId: deal.dealId,
      id: deal.id,
      path,
      state: 'live',
      firstSeenAt: prev?.firstSeenAt ?? nowIso,
      lastSeenAt: nowIso,
      goneSince: null,
      deal,
    });
  }

  // 2. Deals that were live before and are not now.
  for (const prev of previousEntries) {
    if (liveByDealId.has(prev.dealId) || usedPaths.has(prev.path)) continue;
    const goneSince = prev.state === 'gone' && prev.goneSince ? prev.goneSince : prev.lastSeenAt;
    if (now.getTime() - Date.parse(goneSince) > GONE_RETENTION_DAYS * DAY_MS) continue;
    usedPaths.add(prev.path);
    entries.push({ ...prev, state: 'gone', goneSince });
  }

  entries.sort((a, b) => {
    if (a.state !== b.state) return a.state === 'live' ? -1 : 1;
    return Date.parse(b.deal.publishedAt) - Date.parse(a.deal.publishedAt) || b.dealId - a.dealId;
  });

  return { version: 1, generatedAt: nowIso, deals: entries };
}

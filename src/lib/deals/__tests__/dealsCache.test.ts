import { describe, expect, it } from 'vitest';
import type { PublicDeal } from '../dealTypes';
import {
  DEALS_CACHE_TTL_MS,
  dealsCacheKey,
  isDealsCacheDisabled,
  readDealsCache,
  writeDealsCache,
} from '../dealsCache';

function fakeStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k: string) => (data.has(k) ? (data.get(k) as string) : null),
    key: (i: number) => Array.from(data.keys())[i] ?? null,
    removeItem: (k: string) => void data.delete(k),
    setItem: (k: string, v: string) => void data.set(k, v),
  } as Storage;
}

const deal = (id: string, expiresAt: string | null = null) => ({ id, title: id, expiresAt } as unknown as PublicDeal);
const key = dealsCacheKey({ pageSize: 24 });
const T0 = Date.parse('2026-12-10T10:00:00.000Z');

describe('dealsCache', () => {
  it('returns a saved first page within the TTL, then nothing after it', () => {
    const s = fakeStorage();
    writeDealsCache(key, { deals: [deal('a')], hasMore: false, skippedCount: 1, cursorValue: null }, T0, s);

    const hit = readDealsCache(key, T0 + DEALS_CACHE_TTL_MS - 1, s);
    expect(hit?.deals.map((d) => d.id)).toEqual(['a']);
    expect(hit?.skippedCount).toBe(1);

    expect(readDealsCache(key, T0 + DEALS_CACHE_TTL_MS, s)).toBeNull();
    expect(s.getItem(key)).toBeNull(); // expired entries are removed
  });

  it('drops a deal that expired while it was cached', () => {
    const s = fakeStorage();
    writeDealsCache(
      key,
      { deals: [deal('keep'), deal('gone', '2026-12-10T10:01:00.000Z')], hasMore: false, skippedCount: 0, cursorValue: null },
      T0,
      s,
    );
    const hit = readDealsCache(key, T0 + 2 * 60 * 1000, s);
    expect(hit?.deals.map((d) => d.id)).toEqual(['keep']);
  });

  it('keeps the cursor so Load more still works, and refuses a dead-end page', () => {
    const s = fakeStorage();
    writeDealsCache(key, { deals: [deal('a')], hasMore: true, skippedCount: 0, cursorValue: '2026-12-09T00:00:00.000Z' }, T0, s);
    expect(readDealsCache(key, T0 + 1, s)?.cursorValue).toBe('2026-12-09T00:00:00.000Z');

    const s2 = fakeStorage();
    writeDealsCache(key, { deals: [deal('a')], hasMore: true, skippedCount: 0, cursorValue: null }, T0, s2);
    expect(s2.getItem(key)).toBeNull();
  });

  it('ignores corrupt or future-dated entries and missing storage', () => {
    const s = fakeStorage();
    s.setItem(key, '{not json');
    expect(readDealsCache(key, T0, s)).toBeNull();
    s.setItem(key, JSON.stringify({ savedAt: T0 + 999999, deals: [], hasMore: false, skippedCount: 0 }));
    expect(readDealsCache(key, T0, s)).toBeNull();
    expect(readDealsCache(key, T0, null)).toBeNull();
    expect(() => writeDealsCache(key, { deals: [], hasMore: false, skippedCount: 0, cursorValue: null }, T0, null)).not.toThrow();
  });

  it('keys by page size, marketplace and category', () => {
    expect(dealsCacheKey({ pageSize: 24, marketplace: 'Amazon' })).not.toBe(dealsCacheKey({ pageSize: 24 }));
    expect(dealsCacheKey({ pageSize: 24, category: 'Audio' })).not.toBe(dealsCacheKey({ pageSize: 24, marketplace: 'Audio' }));
  });

  it('can be bypassed with ?fresh=1', () => {
    expect(isDealsCacheDisabled('?fresh=1')).toBe(true);
    expect(isDealsCacheDisabled('?utm=x')).toBe(false);
    expect(isDealsCacheDisabled('')).toBe(false);
  });
});

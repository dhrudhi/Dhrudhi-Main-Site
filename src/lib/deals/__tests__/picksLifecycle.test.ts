import { describe, expect, it } from 'vitest';
import { buildDealsIndex, type DealsIndex } from '../picksLifecycle';

function rawDoc(dealId: number, overrides: Record<string, unknown> = {}) {
  return {
    id: `doc-${dealId}`,
    data: {
      schemaVersion: 1,
      publicationVersion: 1,
      publicationId: `pub-${dealId}`,
      dealId,
      title: `Product ${dealId}`,
      marketplace: 'Amazon',
      category: 'Footwear',
      currentPrice: 100 + dealId,
      affiliateUrl: 'https://www.amazon.in/dp/X?tag=dhrudhi-21',
      publishedAt: '2026-12-01T00:00:00.000Z',
      status: 'PUBLISHED',
      ...overrides,
    },
  };
}

const T0 = new Date('2026-12-10T00:00:00.000Z');
const day = (n: number) => new Date(T0.getTime() + n * 86400000);

describe('buildDealsIndex', () => {
  it('marks dropped deals gone, keeps them 30 days, then drops them', () => {
    const first = buildDealsIndex({ docs: [rawDoc(1), rawDoc(2)], previous: null }, T0);
    expect(first.deals.map((d) => [d.dealId, d.state])).toEqual([
      [2, 'live'],
      [1, 'live'],
    ]);

    const second = buildDealsIndex({ docs: [rawDoc(1)], previous: first }, day(1));
    const gone = second.deals.find((d) => d.dealId === 2);
    expect(gone?.state).toBe('gone');
    expect(gone?.goneSince).toBe(T0.toISOString());

    const day29 = buildDealsIndex({ docs: [rawDoc(1)], previous: second }, day(29));
    expect(day29.deals.find((d) => d.dealId === 2)?.state).toBe('gone');

    const day31 = buildDealsIndex({ docs: [rawDoc(1)], previous: day29 }, day(31));
    expect(day31.deals.find((d) => d.dealId === 2)).toBeUndefined();
  });

  it('treats a PUBLISHED doc past expiresAt as gone', () => {
    const first = buildDealsIndex({ docs: [rawDoc(1, { expiresAt: '2026-12-12T00:00:00.000Z' })], previous: null }, T0);
    expect(first.deals[0].state).toBe('live');
    const later = buildDealsIndex(
      { docs: [rawDoc(1, { expiresAt: '2026-12-12T00:00:00.000Z' })], previous: first },
      day(3),
    );
    expect(later.deals[0].state).toBe('gone');
  });

  it('keeps a deal URL stable when its title changes, and revives gone deals', () => {
    const first = buildDealsIndex({ docs: [rawDoc(5)], previous: null }, T0);
    const renamed = buildDealsIndex({ docs: [rawDoc(5, { title: 'Brand new name' })], previous: first }, day(1));
    expect(renamed.deals[0].path).toBe(first.deals[0].path);

    const gone = buildDealsIndex({ docs: [], previous: renamed }, day(2));
    const back = buildDealsIndex({ docs: [rawDoc(5)], previous: gone }, day(3));
    expect(back.deals[0]).toMatchObject({ state: 'live', goneSince: null, path: first.deals[0].path });
  });

  it('ignores malformed previous entries', () => {
    const previous = { version: 1, generatedAt: T0.toISOString(), deals: [{ dealId: 'x' }] } as unknown as DealsIndex;
    expect(buildDealsIndex({ docs: [], previous }, T0).deals).toEqual([]);
  });
});

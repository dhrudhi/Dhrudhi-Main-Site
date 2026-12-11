import { describe, expect, it } from 'vitest';
import { normalizePriceInsight } from '../dealValidation';
import { chartGeometry, claimBadge, hasChart } from '../priceInsight';

const series = [
  { t: '2026-11-20T10:00:00.000Z', p: 1000 },
  { t: '2026-11-25T10:00:00.000Z', p: 980 },
  { t: '2026-12-01T10:00:00.000Z', p: 1010 },
  { t: '2026-12-10T10:00:00.000Z', p: 899 },
];

describe('normalizePriceInsight', () => {
  it('keeps a valid insight and sorts the series', () => {
    const v = normalizePriceInsight({
      badge: 'VERIFIED_DROP', usualPrice: 1000, lowest30d: 899, lowest90d: 899, daysTracked: 21.4,
      observationCount: 6, trackingSince: '2026-11-20T10:00:00.000Z', lastCheckedAt: '2026-12-10T10:00:00.000Z',
      series: [...series].reverse(),
    });
    expect(v?.badge).toBe('VERIFIED_DROP');
    expect(v?.daysTracked).toBe(21);
    expect(v?.series.map((s) => s.p)).toEqual([1000, 980, 1010, 899]);
  });

  it('drops an unknown badge and bad points instead of guessing', () => {
    const v = normalizePriceInsight({
      badge: 'BEST_EVER', usualPrice: -5, series: [{ t: 'nope', p: 10 }, { t: '2026-12-10T10:00:00.000Z', p: 0 }],
    });
    expect(v).toMatchObject({ badge: null, usualPrice: null, series: [] });
  });

  it('never carries usual or lowest prices with NEW_LISTING', () => {
    const v = normalizePriceInsight({ badge: 'NEW_LISTING', usualPrice: 1000, lowest30d: 900, series });
    expect(v).toMatchObject({ badge: 'NEW_LISTING', usualPrice: null, lowest30d: null, lowest90d: null });
    expect(hasChart(v)).toBe(false);
  });

  it('returns null for a missing insight', () => {
    expect(normalizePriceInsight(undefined)).toBeNull();
    expect(normalizePriceInsight([1, 2])).toBeNull();
  });
});

describe('claimBadge / chartGeometry', () => {
  it('treats NEW_LISTING as no claim', () => {
    expect(claimBadge({ badge: 'NEW_LISTING' } as never)).toBeNull();
    expect(claimBadge({ badge: 'LOWEST_90D' } as never)).toBe('LOWEST_90D');
    expect(claimBadge(null)).toBeNull();
  });

  it('draws a step line inside the box and marks the lowest point', () => {
    const g = chartGeometry(series, 1000, 320, 96)!;
    expect(g.minPrice).toBe(899);
    expect(g.maxPrice).toBe(1010);
    expect(g.lowest.p).toBe(899);
    expect(g.path.startsWith('M6.0,')).toBe(true);
    expect(g.path).toContain(' H');
    for (const pt of g.points) {
      expect(pt.x).toBeGreaterThanOrEqual(6);
      expect(pt.x).toBeLessThanOrEqual(314);
      expect(pt.y).toBeGreaterThanOrEqual(6);
      expect(pt.y).toBeLessThanOrEqual(90);
    }
    expect(g.usualY).not.toBeNull();
  });

  it('needs at least two points', () => {
    expect(chartGeometry(series.slice(0, 1), null, 320, 96)).toBeNull();
  });
});

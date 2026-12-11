import type { MetadataRoute } from 'next';
import { DEAL_GROUPS } from '@/lib/deals/dealGroups';
import { absoluteUrl, categoryPath, isPicksNoindex, MIN_DEALS_FOR_INDEXED_LIST, storePath } from '@/lib/deals/dealSeo';
import { hasDealPage, latestCheckedAt, liveInGroup, liveInStore, loadPicksData, storesWithDeals } from '@/lib/deals/picksSnapshot';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://dhrudhi.in';
  const siteRoutes = ['/', '/about/', '/contact/', '/privacy/', '/affiliate-disclosure/', '/terms/', '/editorial-policy/'];

  const entries: MetadataRoute.Sitemap = siteRoutes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: 'monthly',
    priority: route === '/' ? 1.0 : 0.7,
  }));

  if (isPicksNoindex()) return entries;

  // Same data that renders the pages; only indexable pages are listed.
  const data = loadPicksData();
  const picksLastmod = latestCheckedAt(data.live);
  entries.push({
    url: `${base}/picks/`,
    ...(picksLastmod ? { lastModified: picksLastmod } : {}),
    changeFrequency: 'hourly',
    priority: 0.9,
  });

  entries.push({ url: `${base}/picks/how-we-verify-prices/`, changeFrequency: 'monthly', priority: 0.5 });

  for (const group of DEAL_GROUPS) {
    const live = liveInGroup(data, group);
    if (live.length < MIN_DEALS_FOR_INDEXED_LIST) continue;
    entries.push({
      url: absoluteUrl(categoryPath(group)),
      lastModified: latestCheckedAt(live) ?? undefined,
      changeFrequency: 'daily',
      priority: 0.6,
    });
  }

  for (const store of storesWithDeals(data)) {
    const live = liveInStore(data, store.slug);
    if (live.length < MIN_DEALS_FOR_INDEXED_LIST) continue;
    entries.push({
      url: absoluteUrl(storePath(store.name)),
      lastModified: latestCheckedAt(live) ?? undefined,
      changeFrequency: 'daily',
      priority: 0.6,
    });
  }

  for (const e of data.live.filter(hasDealPage)) {
    entries.push({
      url: absoluteUrl(e.path),
      lastModified: e.deal.sourceUpdatedAt ?? e.deal.updatedAt,
      changeFrequency: 'daily',
      priority: 0.5,
    });
  }

  return entries;
}

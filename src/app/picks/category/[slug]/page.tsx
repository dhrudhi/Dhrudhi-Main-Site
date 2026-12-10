import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PicksShell from '@/components/picks/PicksShell';
import StaticListPage from '@/components/picks/seo/StaticListPage';
import { DEAL_GROUPS } from '@/lib/deals/dealGroups';
import {
  absoluteUrl,
  categoryPath,
  groupFromSlug,
  groupLabel,
  groupSlug,
  listIntro,
  MIN_DEALS_FOR_INDEXED_LIST,
  PICKS_DEFAULT_OG_IMAGE,
  picksRobots,
} from '@/lib/deals/dealSeo';
import { latestCheckedAt, liveInGroup, loadPicksData, picksSummary } from '@/lib/deals/picksSnapshot';

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return DEAL_GROUPS.map((g) => ({ slug: groupSlug(g) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const group = groupFromSlug(slug);
  if (!group) return {};
  const entries = liveInGroup(loadPicksData(), group);
  const label = groupLabel(group);
  const title = `${label} deals today${entries.length ? ` (${entries.length})` : ''} | Dhrudhi Picks`;
  const description = `Current ${label} deals from Indian stores, with the store's price, MRP and the time we last checked. Updated every few hours.`;
  const url = absoluteUrl(categoryPath(group));
  const robots = picksRobots(entries.length >= MIN_DEALS_FOR_INDEXED_LIST);
  return {
    title,
    description,
    ...(robots ? { robots } : {}),
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'en_IN', siteName: 'Dhrudhi Picks', images: [{ url: PICKS_DEFAULT_OG_IMAGE, alt: 'Dhrudhi Picks' }] },
    twitter: { card: 'summary_large_image', title, description, images: [PICKS_DEFAULT_OG_IMAGE] },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = groupFromSlug(slug);
  if (!group) notFound();
  const data = loadPicksData();
  const entries = liveInGroup(data, group);
  const label = groupLabel(group);
  const siblings = DEAL_GROUPS.filter((g) => g !== group)
    .map((g) => ({ name: groupLabel(g), path: categoryPath(g), count: liveInGroup(data, g).length }))
    .filter((s) => s.count > 0);

  return (
    <PicksShell initialSummary={picksSummary(data)}>
      <StaticListPage
        heading={`${label} deals`}
        intro={listIntro('category', label, entries.length, latestCheckedAt(entries))}
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Picks', path: '/picks/' },
          { name: label, path: categoryPath(group) },
        ]}
        entries={entries}
        siblings={siblings}
        siblingsLabel="Other categories"
      />
    </PicksShell>
  );
}

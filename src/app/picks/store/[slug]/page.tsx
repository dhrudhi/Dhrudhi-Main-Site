import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PicksShell from '@/components/picks/PicksShell';
import StaticListPage from '@/components/picks/seo/StaticListPage';
import {
  absoluteUrl,
  listIntro,
  MIN_DEALS_FOR_INDEXED_LIST,
  PICKS_DEFAULT_OG_IMAGE,
  picksRobots,
  storePath,
} from '@/lib/deals/dealSeo';
import { latestCheckedAt, liveInStore, loadPicksData, picksSummary, storesWithDeals } from '@/lib/deals/picksSnapshot';

export const dynamicParams = false;

const EMPTY_PLACEHOLDER = '_no-stores';

function storeFor(slug: string) {
  return storesWithDeals(loadPicksData()).find((s) => s.slug === slug) ?? null;
}

export function generateStaticParams(): { slug: string }[] {
  const stores = storesWithDeals(loadPicksData()).map((s) => ({ slug: s.slug }));
  return stores.length > 0 ? stores : [{ slug: EMPTY_PLACEHOLDER }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = storeFor(slug);
  if (!store) return { title: 'Store not found | Dhrudhi Picks', robots: { index: false, follow: true } };
  const entries = liveInStore(loadPicksData(), slug);
  const title = `${store.name} deals today${entries.length ? ` (${entries.length})` : ''} | Dhrudhi Picks`;
  const description = `Current deals on ${store.name}, with the price, MRP and the time we last checked each one. Updated every few hours.`;
  const url = absoluteUrl(storePath(store.name));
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

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = storeFor(slug);
  if (!store) notFound();
  const data = loadPicksData();
  const entries = liveInStore(data, slug);
  const siblings = storesWithDeals(data)
    .filter((s) => s.slug !== slug)
    .map((s) => ({ name: s.name, path: storePath(s.name), count: liveInStore(data, s.slug).length }));

  return (
    <PicksShell initialSummary={picksSummary(data)}>
      <StaticListPage
        heading={`${store.name} deals`}
        intro={listIntro('store', store.name, entries.length, latestCheckedAt(entries))}
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Picks', path: '/picks/' },
          { name: store.name, path: storePath(store.name) },
        ]}
        entries={entries}
        siblings={siblings}
        siblingsLabel="Other stores"
      />
    </PicksShell>
  );
}

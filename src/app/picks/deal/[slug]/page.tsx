import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PicksShell from '@/components/picks/PicksShell';
import StaticDealPage from '@/components/picks/seo/StaticDealPage';
import {
  absoluteUrl,
  dealGroup,
  dealMetaDescription,
  dealPageTitle,
  PICKS_DEFAULT_OG_IMAGE,
  picksRobots,
  slugFromDealPath,
  uniqueTitles,
} from '@/lib/deals/dealSeo';
import type { DealsIndexEntry } from '@/lib/deals/picksLifecycle';
import { dealPageEntries, loadPicksData, picksSummary, similarLiveDeals } from '@/lib/deals/picksSnapshot';

export const dynamicParams = false;

/** Placeholder param so `output: 'export'` can build when no snapshot exists (offline builds). */
const EMPTY_PLACEHOLDER = '_no-deals';

function entryForSlug(slug: string): DealsIndexEntry | null {
  return dealPageEntries(loadPicksData()).find((e) => slugFromDealPath(e.path) === slug) ?? null;
}

let titleMap: Map<DealsIndexEntry, string> | null = null;
function pageTitle(entry: DealsIndexEntry): string {
  if (!titleMap) {
    titleMap = uniqueTitles(
      dealPageEntries(loadPicksData()),
      (e) => dealPageTitle(e.deal, e.state === 'gone'),
      (e) => e.dealId,
    );
  }
  return titleMap.get(entry) ?? dealPageTitle(entry.deal, entry.state === 'gone');
}

export function generateStaticParams(): { slug: string }[] {
  const params = dealPageEntries(loadPicksData()).map((e) => ({ slug: slugFromDealPath(e.path) }));
  return params.length > 0 ? params : [{ slug: EMPTY_PLACEHOLDER }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = entryForSlug(slug);
  if (!entry) return { title: 'Deal not found | Dhrudhi Picks', robots: { index: false, follow: true } };

  const { deal } = entry;
  const gone = entry.state === 'gone';
  const title = pageTitle(entry);
  const description = dealMetaDescription(deal, gone);
  const url = absoluteUrl(entry.path);
  const image = deal.hasPermittedImage && deal.imageUrl ? deal.imageUrl : PICKS_DEFAULT_OG_IMAGE;
  const imageAlt = deal.hasPermittedImage && deal.imageUrl ? (deal.imageAlt ?? deal.title) : 'Dhrudhi Picks';
  const robots = picksRobots(!gone);

  return {
    title,
    description,
    ...(robots ? { robots } : {}),
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      locale: 'en_IN',
      siteName: 'Dhrudhi Picks',
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function DealPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = entryForSlug(slug);
  if (!entry) notFound();
  const data = loadPicksData();
  const related = similarLiveDeals(data, dealGroup(entry.deal), entry.dealId, 4);

  return (
    <PicksShell initialSummary={picksSummary(data)}>
      <StaticDealPage entry={entry} related={related} />
    </PicksShell>
  );
}

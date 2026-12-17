import type { Metadata } from 'next';
import PicksCatalog from '@/components/picks/PicksCatalog';
import PicksShell from '@/components/picks/PicksShell';
import JsonLd from '@/components/picks/seo/JsonLd';
import { PICKS_PREVIEW_FIXTURES } from '@/lib/deals/picksFixtures';
import { breadcrumbJsonLd, PICKS_DEFAULT_OG_IMAGE, PICKS_URL, picksRobots } from '@/lib/deals/dealSeo';
import { loadPicksData, picksSummary, toCardDeal } from '@/lib/deals/picksSnapshot';

const TITLE = 'Dhrudhi Picks — Curated Indian Deals & Verified Offers';
const DESCRIPTION =
  'Discover verified price drops, coupon offers, and bank discounts across trusted Indian marketplaces on Dhrudhi Picks.';

/** Newest deals rendered into /picks/ itself; the rest are on category and store pages. */
const LISTING_SNAPSHOT_LIMIT = 120;

const robots = picksRobots(true);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...(robots ? { robots } : {}),
  alternates: {
    canonical: PICKS_URL,
    types: { 'application/rss+xml': [{ url: '/picks/deals.rss', title: 'Dhrudhi Picks: latest deals' }] },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PICKS_URL,
    type: 'website',
    locale: 'en_IN',
    siteName: 'Dhrudhi Picks',
    images: [{ url: PICKS_DEFAULT_OG_IMAGE, alt: 'Dhrudhi Picks' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [PICKS_DEFAULT_OG_IMAGE] },
};

export default function PicksPage() {
  const previewDeals =
    process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1' ? PICKS_PREVIEW_FIXTURES : undefined;
  const data = loadPicksData();
  const initialDeals =
    !previewDeals && data.available ? data.live.slice(0, LISTING_SNAPSHOT_LIMIT).map(toCardDeal) : undefined;

  return (
    <PicksShell initialSummary={data.available ? picksSummary(data) : undefined}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Picks', path: '/picks/' },
        ])}
      />
      <PicksCatalog previewDeals={previewDeals} initialDeals={initialDeals} />
    </PicksShell>
  );
}

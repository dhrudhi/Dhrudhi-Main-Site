import type { Metadata } from 'next';
import PicksCatalog from '@/components/picks/PicksCatalog';
import PicksShell from '@/components/picks/PicksShell';
import { PICKS_PREVIEW_FIXTURES } from '@/lib/deals/picksFixtures';

const picksNoindex = process.env.NEXT_PUBLIC_PICKS_NOINDEX !== 'false';

export const metadata: Metadata = {
  title: 'Dhrudhi Picks — Curated Indian Deals & Verified Offers',
  description:
    'Discover verified price drops, coupon offers, and bank discounts across trusted Indian marketplaces on Dhrudhi Picks.',
  ...(picksNoindex ? { robots: { index: false, follow: false } } : {}),
  alternates: {
    canonical: 'https://dhrudhi.in/picks/',
  },
  openGraph: {
    title: 'Dhrudhi Picks — Curated Indian Deals & Verified Offers',
    description:
      'Discover verified price drops, coupon offers, and bank discounts across trusted Indian marketplaces on Dhrudhi Picks.',
    url: 'https://dhrudhi.in/picks/',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: 'https://dhrudhi.in/images/swara-hero.jpg',
        alt: 'Dhrudhi Picks',
      },
    ],
  },
};

export default function PicksPage() {
  const previewDeals =
    process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1' ? PICKS_PREVIEW_FIXTURES : undefined;

  return (
    <PicksShell>
      <PicksCatalog previewDeals={previewDeals} />
    </PicksShell>
  );
}

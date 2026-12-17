import type { Metadata } from 'next';
import PicksShell from '@/components/picks/PicksShell';
import PicksDealDetail from '@/components/picks/PicksDealDetail';
import { PICKS_PREVIEW_FIXTURES } from '@/lib/deals/picksFixtures';

// Legacy ?id= links: client-loaded and never indexed. Pre-rendered deals redirect to /picks/deal/<slug>-<id>/.
export const metadata: Metadata = {
  title: 'Deal details | Dhrudhi Picks',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://dhrudhi.in/picks/' },
};

export default function PicksDealPage() {
  const previewDeals =
    process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1' ? PICKS_PREVIEW_FIXTURES : undefined;
  return (
    <PicksShell>
      <PicksDealDetail previewDeals={previewDeals} />
    </PicksShell>
  );
}

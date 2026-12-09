import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';

export const metadata: Metadata = {
  title: 'Affiliate Disclosure — Dhrudhi Picks',
  description: 'How Dhrudhi Picks earns affiliate commissions.',
};

export default function AffiliateDisclosurePage() {
  return (
    <PicksInfoPage
      title="Affiliate Disclosure"
      subtitle="Transparency about how Dhrudhi Picks is funded."
      sections={[
        {
          heading: 'Affiliate Relationships',
          body: [
            'Dhrudhi Picks is an independent site and earns commissions through affiliate programmes when you click qualifying links and complete a purchase on a merchant website, at no additional cost to you.',
          ],
        },
        {
          heading: 'Link Labeling & Pricing',
          body: [
            'Every direct deal CTA is labeled as an affiliate link with the timestamp when the price was last checked. Merchant prices, stock, and bank or coupon offers may change at any time.',
          ],
        },
      ]}
    />
  );
}

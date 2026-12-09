import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';

export const metadata: Metadata = {
  title: 'Terms of Use — Dhrudhi Picks',
  description: 'Terms of use for Dhrudhi Picks.',
};

export default function TermsPage() {
  return (
    <PicksInfoPage
      title="Terms of Use"
      subtitle="Conditions for browsing deal listings on Dhrudhi Picks."
      sections={[
        {
          heading: 'Informational Listings Only',
          body: [
            'Deal listings, prices, discounts, coupon codes, and expiry times shown on Dhrudhi Picks are provided for informational purposes only based on the last checked timestamp. We do not sell products directly.',
          ],
        },
        {
          heading: 'Merchant Responsibility',
          body: [
            'All purchases, shipping, returns, and warranties are governed exclusively by the third-party merchant you buy from. Always verify the final price and offer terms on the merchant checkout page before ordering.',
          ],
        },
        {
          heading: 'Operator & Jurisdiction',
          body: [
            'Operator: [TODO: Operator Legal Name], [TODO: Postal Address].',
            'Contact: [TODO: Contact Email].',
          ],
        },
      ]}
    />
  );
}

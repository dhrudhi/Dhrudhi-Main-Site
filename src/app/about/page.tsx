import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';

export const metadata: Metadata = {
  title: 'About Dhrudhi Picks',
  description: 'About Dhrudhi Picks — curated Indian marketplace deals and verified offers.',
};

export default function AboutPage() {
  return (
    <PicksInfoPage
      title="About Dhrudhi Picks"
      subtitle="An independent deal-curation page highlighting price drops, coupons, and bank offers across Indian marketplaces."
      sections={[
        {
          heading: 'What We Do',
          body: [
            'Dhrudhi Picks collects and reviews deal listings across Indian online marketplaces and displays each offer with the price and timestamp recorded when it was last checked.',
          ],
        },
        {
          heading: 'Operator Details',
          body: [
            'Operated by: [TODO: Operator Legal Name].',
            'Registered Location: [TODO: City, State, Postal Address].',
            'Contact: [TODO: Contact Email].',
          ],
        },
      ]}
    />
  );
}

import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';

export const metadata: Metadata = {
  title: 'Editorial Policy — Dhrudhi Picks',
  description: 'How deals are reviewed and published on Dhrudhi Picks.',
};

export default function EditorialPolicyPage() {
  return (
    <PicksInfoPage
      title="Editorial Policy"
      subtitle="How deals are selected, checked, and kept accurate on Dhrudhi Picks."
      sections={[
        {
          heading: 'Selection & Independence',
          body: [
            'Deals are reviewed before publication to confirm product identity, merchant pricing, and applicable coupon or bank offer details. Affiliate commission rates do not alter the displayed price or timestamp.',
          ],
        },
        {
          heading: 'Timestamps, Expiry & Images',
          body: [
            'We display the timestamp when each price was last checked. Expiry countdowns or dates are shown only when an explicit expiry timestamp is recorded; we never invent expiry dates or substitute unrelated product images.',
          ],
        },
      ]}
    />
  );
}

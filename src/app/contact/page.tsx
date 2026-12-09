import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';

export const metadata: Metadata = {
  title: 'Contact — Dhrudhi Picks',
  description: 'Contact details for Dhrudhi Picks.',
};

export default function ContactPage() {
  return (
    <PicksInfoPage
      title="Contact Us"
      subtitle="Reach out regarding deal corrections, expired offers, or general inquiries."
      sections={[
        {
          heading: 'Direct Contact',
          body: [
            'Operator: [TODO: Operator Legal Name].',
            'Email: [TODO: Contact Email].',
            'Postal Address: [TODO: Postal Address].',
          ],
        },
        {
          heading: 'Reporting an Expired or Changed Price',
          body: [
            'Merchant prices and coupon availability can change after an offer is checked. If you spot a discrepancy on a listed deal, please email the deal title and URL to [TODO: Contact Email].',
          ],
        },
      ]}
    />
  );
}

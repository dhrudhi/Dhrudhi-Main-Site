import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';

export const metadata: Metadata = {
  title: 'Privacy Policy — Dhrudhi Picks',
  description: 'Privacy information for Dhrudhi Picks.',
};

export default function PrivacyPage() {
  return (
    <PicksInfoPage
      title="Privacy Policy"
      subtitle="How Dhrudhi Picks handles data when you browse the public deal catalog."
      sections={[
        {
          heading: 'Data We Read and Store',
          body: [
            'The /picks catalog is a read-only static web page. Your browser connects directly to Cloud Firestore solely to read publicly published deal documents.',
            'Dhrudhi Picks does not require user accounts, does not collect personal profile information on /picks, and does not run third-party advertising trackers or analytics scripts on /picks.',
          ],
        },
        {
          heading: 'External Merchant Links',
          body: [
            'When you click a "Claim Deal" link, you leave this site and visit the third-party merchant or affiliate network URL. Their own privacy policies and cookies apply once you leave our domain.',
          ],
        },
        {
          heading: 'Privacy Contact',
          body: [
            'Data Controller: [TODO: Operator Legal Name], [TODO: Postal Address].',
            'Questions: [TODO: Contact Email].',
          ],
        },
      ]}
    />
  );
}

import type { Metadata } from 'next';
import PicksInfoPage from '@/components/picks/PicksInfoPage';
import { absoluteUrl, picksRobots } from '@/lib/deals/dealSeo';
import { HOW_WE_VERIFY_PATH } from '@/lib/deals/priceInsight';

const robots = picksRobots(true);

export const metadata: Metadata = {
  title: 'How we verify prices | Dhrudhi Picks',
  description:
    'What prices Dhrudhi Picks records, how often, what Verified Drop and the other price badges mean, and their limits.',
  alternates: { canonical: absoluteUrl(HOW_WE_VERIFY_PATH) },
  ...(robots ? { robots } : {}),
};

export default function HowWeVerifyPricesPage() {
  return (
    <PicksInfoPage
      title="How we verify prices"
      subtitle="We keep our own record of every price we see, so a badge on Dhrudhi Picks means something. Here is exactly what we record and what each badge means."
      sections={[
        {
          heading: 'What we record',
          body: [
            'Each time we see a price for a product, we save it with the store, the time we saw it, and where it came from: a deal post we collected, or a price our editors entered by hand. We record one history per product (for example one Amazon ASIN), so every deal for the same product adds to the same record.',
            'We only save prices we actually saw. We never estimate, fill in or invent a price, and store home, search and category pages get no price history at all.',
          ],
        },
        {
          heading: 'How often',
          body: [
            'We record a price whenever a new deal for the product reaches us or an editor updates it. We do not crawl store websites. If the price and stock status have not changed, we skip saving a duplicate for six hours to keep the record tidy.',
            'Because most of our prices come from deal posts, the "usual price we’ve seen" is the typical price in those posts over the last 30 days, which can be lower than the price a store usually charges.',
          ],
        },
        {
          heading: 'What the badges mean',
          body: [
            'Verified Drop: we have tracked the product for at least 14 days and seen at least 5 prices, the current price is at least 10% below the usual price we have seen in the 30 days before it, and it is no more than 2% above the lowest earlier price in those 30 days.',
            'Lowest in 30 days / Lowest in 90 days: the current price is equal to or below every earlier price we recorded in that period, with at least 5 prices in 30 days, or at least 60 days and 8 prices for the 90-day badge.',
            'New listing: we started tracking recently. The deal page shows the date tracking started and makes no claim about whether the price is low.',
            'No badge: the price is not unusually low by these rules, or our last recorded price is more than 48 hours old. We do not use the store’s MRP or "% off" figure as a headline claim.',
          ],
        },
        {
          heading: 'Prices can change',
          body: [
            'Every deal page shows when we last recorded its price. Stores change prices and stock often, sometimes within minutes, so the price at the store may differ from ours. The price shown at the store when you buy is the one that applies.',
          ],
        },
      ]}
    />
  );
}

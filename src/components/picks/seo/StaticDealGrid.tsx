import React from 'react';
import DealCard from '@/components/picks/DealCard';
import type { CardDeal } from '@/lib/deals/picksSnapshot';

/** Same card grid as /picks, rendered at build time. */
export default function StaticDealGrid({ deals, label }: { deals: CardDeal[]; label: string }) {
  return (
    <section aria-label={label}>
      <div data-landmark="card-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
        {deals.map((deal) => (
          <div key={deal.id}>
            <DealCard deal={deal} />
          </div>
        ))}
      </div>
    </section>
  );
}

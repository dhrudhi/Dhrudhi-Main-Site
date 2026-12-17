import type { Metadata } from 'next';
import Link from 'next/link';
import { formatInrPrice, getDisplayPrice } from '@/lib/deals/dealFormatters';
import { hasDealPage, loadPicksData } from '@/lib/deals/picksSnapshot';

export const metadata: Metadata = {
  title: 'Page not found | Dhrudhi',
  robots: { index: false, follow: true },
};

/** Site-wide 404 (Firebase Hosting serves out/404.html). Suggests current live deals. */
export default function NotFound() {
  const live = loadPicksData().live.filter(hasDealPage).slice(0, 6);
  return (
    <main className="min-h-screen w-full bg-[#fcfbf6] text-[#191917] flex items-start justify-center px-4 py-16">
      <div className="w-full max-w-2xl space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8e723e]">404</p>
          <h1 className="text-3xl font-bold">This page is not here</h1>
          <p className="text-sm text-[#5a5b56]">
            The link may be old, or the deal may have ended. Try the{' '}
            <Link href="/picks/" className="underline underline-offset-2 text-[#1b6d56]">
              current picks
            </Link>{' '}
            or go to the{' '}
            <Link href="/" className="underline underline-offset-2 text-[#1b6d56]">
              home page
            </Link>
            .
          </p>
        </div>
        {live.length > 0 && (
          <section aria-labelledby="live-deals-heading" className="space-y-3">
            <h2 id="live-deals-heading" className="text-lg font-semibold">
              Live deals right now
            </h2>
            <ul className="divide-y divide-[#e9ddc3] rounded-2xl border border-[#e9ddc3] bg-white">
              {live.map((e) => {
                const price = formatInrPrice(getDisplayPrice(e.deal));
                return (
                  <li key={e.dealId}>
                    <Link
                      href={e.path}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-[#f7f2e5]"
                    >
                      <span className="text-sm font-medium line-clamp-1">{e.deal.title}</span>
                      <span className="shrink-0 text-sm text-[#5a5b56]">
                        {price}
                        {e.deal.marketplace ? ` · ${e.deal.marketplace}` : ''}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}

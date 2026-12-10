import React from 'react';
import Link from 'next/link';
import AffiliateNote from './AffiliateNote';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import StaticDealGrid from './StaticDealGrid';
import { breadcrumbJsonLd, type BreadcrumbItem } from '@/lib/deals/dealSeo';
import type { DealsIndexEntry } from '@/lib/deals/picksLifecycle';
import { toCardDeal } from '@/lib/deals/picksSnapshot';

interface Props {
  heading: string;
  intro: string;
  crumbs: BreadcrumbItem[];
  entries: DealsIndexEntry[];
  siblings: { name: string; path: string; count: number }[];
  siblingsLabel: string;
}

/** Category or store page: intro template plus every current deal in it. */
export default function StaticListPage({ heading, intro, crumbs, entries, siblings, siblingsLabel }: Props) {
  return (
    <div className="picks-container py-6 md:py-8 min-h-[60vh] space-y-6">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <div>
        <Breadcrumbs items={crumbs} />
        <h1 className="picks-serif font-bold text-2xl md:text-3xl leading-tight text-[#191917]">{heading}</h1>
        <p className="mt-2 max-w-3xl text-sm text-[#5a5b56]">{intro}</p>
      </div>

      <h2 className="sr-only">Current deals</h2>
      {entries.length > 0 ? (
        <StaticDealGrid deals={entries.map(toCardDeal)} label={heading} />
      ) : (
        <p className="rounded-2xl border border-[#e9ddc3] bg-white p-8 text-center text-sm text-[#5a5b56]">
          No current deals here right now.{' '}
          <Link href="/picks/" className="underline underline-offset-2 hover:text-[#1b6d56]">
            See all picks
          </Link>
        </p>
      )}

      {siblings.length > 0 && (
        <nav aria-label={siblingsLabel} className="space-y-2">
          <h2 className="text-sm font-semibold text-[#191917]">{siblingsLabel}</h2>
          <ul className="flex flex-wrap gap-2">
            {siblings.map((s) => (
              <li key={s.path}>
                <Link
                  href={s.path}
                  className="inline-flex items-center h-9 px-3.5 rounded-xl border border-[#efe6cf] bg-white/70 text-xs font-semibold text-[#3a3b37] hover:bg-white hover:border-[#d4b872]"
                >
                  {s.name} <span className="ml-1 text-[#5a5b56] font-normal">({s.count})</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <AffiliateNote />
    </div>
  );
}

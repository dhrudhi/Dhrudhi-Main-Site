import React from 'react';
import Link from 'next/link';
import type { BreadcrumbItem } from '@/lib/deals/dealSeo';

/** Visible breadcrumb trail; the matching BreadcrumbList JSON-LD is emitted by the page. */
export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#5a5b56] mb-4">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, idx) => {
          const last = idx === items.length - 1;
          return (
            <li key={item.path} className="inline-flex items-center gap-1 min-w-0">
              {last ? (
                <span aria-current="page" className="font-semibold text-[#191917] truncate max-w-[60vw] sm:max-w-[420px]">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="hover:text-[#1b6d56] underline-offset-2 hover:underline">
                  {item.name}
                </Link>
              )}
              {!last && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

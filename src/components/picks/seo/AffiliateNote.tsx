import React from 'react';
import Link from 'next/link';
import { Info } from 'lucide-react';

export default function AffiliateNote() {
  return (
    <div
      role="note"
      aria-label="Affiliate disclosure"
      className="flex items-start gap-2.5 px-4 py-2.5 rounded-xl bg-[#f7f2e5] border border-[#e9ddc3] text-xs text-[#5a5b56]"
    >
      <Info className="w-4 h-4 text-[#b29c62] shrink-0 mt-0.5" aria-hidden="true" />
      <p>
        <strong className="text-[#191917]">Affiliate Disclosure:</strong> Dhrudhi Picks may earn a commission when you
        purchase through affiliate links, at no extra cost to you. Prices and offers are shown as last checked.{' '}
        <Link href="/affiliate-disclosure/" className="underline underline-offset-2 hover:text-[#1b6d56]">
          Read our affiliate disclosure
        </Link>
      </p>
    </div>
  );
}

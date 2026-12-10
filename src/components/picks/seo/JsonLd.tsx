import React from 'react';
import { jsonLdString } from '@/lib/deals/dealSeo';

/** Server-rendered JSON-LD block. */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}

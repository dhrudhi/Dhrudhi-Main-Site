import { absoluteUrl, dealGroup, dealMetaDescription, groupLabel, PICKS_URL } from '@/lib/deals/dealSeo';
import { hasDealPage, loadPicksData } from '@/lib/deals/picksSnapshot';

export const dynamic = 'force-static';

function xml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** RSS 2.0 feed of the 30 newest live deals. */
export function GET(): Response {
  const data = loadPicksData();
  const latest = data.live
    .filter(hasDealPage)
    .sort((a, b) => Date.parse(b.deal.publishedAt) - Date.parse(a.deal.publishedAt) || b.dealId - a.dealId)
    .slice(0, 30);

  const items = latest
    .map((e) => {
      const url = absoluteUrl(e.path);
      return [
        '    <item>',
        `      <title>${xml(e.deal.title)}</title>`,
        `      <link>${xml(url)}</link>`,
        `      <guid isPermaLink="true">${xml(url)}</guid>`,
        `      <pubDate>${new Date(e.deal.publishedAt).toUTCString()}</pubDate>`,
        `      <category>${xml(groupLabel(dealGroup(e.deal)))}</category>`,
        `      <description>${xml(dealMetaDescription(e.deal))}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Dhrudhi Picks: latest deals</title>
    <link>${PICKS_URL}</link>
    <atom:link href="${absoluteUrl('/picks/deals.rss')}" rel="self" type="application/rss+xml" />
    <description>The newest deals on Dhrudhi Picks, with the store price as last checked.</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date(data.generatedAt).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}

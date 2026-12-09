import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const picksNoindex = process.env.NEXT_PUBLIC_PICKS_NOINDEX !== 'false';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        ...(picksNoindex ? { disallow: ['/picks/'] } : {}),
      },
    ],
    sitemap: 'https://dhrudhi.in/sitemap.xml',
  };
}

import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://dhrudhi.in';
  const picksNoindex = process.env.NEXT_PUBLIC_PICKS_NOINDEX !== 'false';
  const routes = [
    '/',
    '/about/',
    '/contact/',
    '/privacy/',
    '/affiliate-disclosure/',
    '/terms/',
    '/editorial-policy/',
    ...(picksNoindex ? [] : ['/picks/']),
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: route === '/picks/' ? 'hourly' : 'monthly',
    priority: route === '/' ? 1.0 : 0.7,
  }));
}

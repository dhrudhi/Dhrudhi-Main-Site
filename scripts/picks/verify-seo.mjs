// CI gate for the pre-rendered /picks pages. Runs after `next build` on out/.
// Fails the build when any deal page lacks a title, canonical, price, last-checked date or valid
// JSON-LD, when list pages break the 5-deal index rule, or when the sitemap lists a page it shouldn't.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'out');
const SITE = 'https://dhrudhi.in';
const MIN_LIST = 5;
const NOINDEX_ALL = process.env.NEXT_PUBLIC_PICKS_NOINDEX !== 'false';
const PLACEHOLDERS = new Set(['_no-deals', '_no-stores']);

const errors = [];
const fail = (file, msg) => errors.push(`${file ? `${path.relative(ROOT, file)}: ` : ''}${msg}`);

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function decodeEntities(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function head(html) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? '';
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '';
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  return { title: decodeEntities(title), canonical, description: decodeEntities(description), robots, noindex: /noindex/.test(robots) };
}

function jsonLdBlocks(file, html) {
  const blocks = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      blocks.push(JSON.parse(m[1]));
    } catch (e) {
      fail(file, `invalid JSON-LD: ${e.message}`);
    }
  }
  return blocks;
}

const isAbsUrl = (v) => typeof v === 'string' && /^https:\/\/[^\s]+$/.test(v);

function checkBreadcrumb(file, blocks) {
  const crumbs = blocks.filter((b) => b['@type'] === 'BreadcrumbList');
  if (crumbs.length !== 1) return fail(file, `expected 1 BreadcrumbList JSON-LD, found ${crumbs.length}`);
  const items = crumbs[0].itemListElement;
  if (crumbs[0]['@context'] !== 'https://schema.org') fail(file, 'BreadcrumbList @context must be https://schema.org');
  if (!Array.isArray(items) || items.length < 2) return fail(file, 'BreadcrumbList needs at least 2 items');
  items.forEach((it, i) => {
    if (it['@type'] !== 'ListItem' || it.position !== i + 1 || !it.name || !isAbsUrl(it.item)) {
      fail(file, `BreadcrumbList item ${i + 1} is missing @type/position/name/item`);
    }
  });
}

function checkProduct(file, blocks, canonical) {
  const products = blocks.filter((b) => b['@type'] === 'Product');
  if (products.length !== 1) return fail(file, `expected 1 Product JSON-LD, found ${products.length}`);
  const p = products[0];
  if (p['@context'] !== 'https://schema.org') fail(file, 'Product @context must be https://schema.org');
  if (typeof p.name !== 'string' || !p.name.trim()) fail(file, 'Product.name missing');
  if ('aggregateRating' in p || 'review' in p) fail(file, 'Product must not carry rating/review data we do not have');
  if (p.image !== undefined && (!Array.isArray(p.image) || !p.image.every(isAbsUrl))) fail(file, 'Product.image must be absolute https URLs');
  const o = p.offers;
  if (!o || o['@type'] !== 'Offer') return fail(file, 'Product.offers (Offer) missing');
  if (typeof o.price !== 'string' || !/^\d+(\.\d{1,2})?$/.test(o.price) || Number(o.price) <= 0) fail(file, `Offer.price invalid: ${o.price}`);
  if (o.priceCurrency !== 'INR') fail(file, 'Offer.priceCurrency must be INR');
  if (!/^https:\/\/schema\.org\/(InStock|OutOfStock|Discontinued|LimitedAvailability|PreOrder|SoldOut)$/.test(o.availability ?? '')) fail(file, 'Offer.availability invalid');
  if (o.url !== canonical) fail(file, 'Offer.url must equal the canonical URL');
  if (o.priceValidUntil !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(o.priceValidUntil)) fail(file, 'Offer.priceValidUntil must be YYYY-MM-DD');
}

function listDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && !PLACEHOLDERS.has(d.name)).map((d) => d.name);
}

// ---------- snapshot ----------
const snapshotPath = path.join(ROOT, '.picks-data', 'snapshot.json');
const snapshot = fs.existsSync(snapshotPath) ? JSON.parse(read(snapshotPath)) : null;
const prerendered = snapshot && snapshot.source !== 'skipped';
if (!prerendered) {
  console.warn('[picks:verify] no deal snapshot (PICKS_SNAPSHOT=skip or missing): deal page checks skipped.');
}

const indexFile = path.join(OUT, 'picks', 'deals-index.json');
const dealsIndex = fs.existsSync(indexFile) ? JSON.parse(read(indexFile)) : null;
if (!dealsIndex || dealsIndex.version !== 1 || !Array.isArray(dealsIndex.deals)) fail(indexFile, 'missing or invalid deals-index.json');
const priced = (d) => [d.deal?.effectivePrice, d.deal?.currentPrice].some((p) => typeof p === 'number' && Number.isFinite(p));
const pageDeals = dealsIndex ? dealsIndex.deals.filter(priced) : [];
const liveCount = pageDeals.filter((d) => d.state === 'live').length;

// ---------- deal pages ----------
const dealDir = path.join(OUT, 'picks', 'deal');
const dealSlugs = listDirs(dealDir);
const titles = new Map();
const pageInfo = new Map(); // url -> { noindex }

if (prerendered && dealsIndex && dealSlugs.length !== pageDeals.length) {
  fail(null, `out/picks/deal has ${dealSlugs.length} pages but deals-index.json lists ${pageDeals.length} priced deals`);
}

for (const slug of dealSlugs) {
  const file = path.join(dealDir, slug, 'index.html');
  if (!fs.existsSync(file)) continue; // the legacy /picks/deal/?id= page lives at out/picks/deal/index.html
  const html = read(file);
  const h = head(html);
  const expectedUrl = `${SITE}/picks/deal/${slug}/`;
  const gone = html.includes('data-testid="deal-gone-banner"');

  if (!h.title) fail(file, 'missing <title>');
  if (titles.has(h.title)) fail(file, `duplicate <title> (also ${titles.get(h.title)})`);
  titles.set(h.title, slug);
  if (h.canonical !== expectedUrl) fail(file, `canonical must be ${expectedUrl}, got "${h.canonical}"`);
  if (!h.description) fail(file, 'missing meta description');
  if (!/<h1[^>]*>[^<]+<\/h1>/.test(html)) fail(file, 'missing H1 with the product name');
  if (!/data-testid="deal-price"[^>]*>[\s\S]{0,200}?₹\s?[\d,]+/.test(html)) fail(file, 'missing price');
  const checked = html.match(/data-testid="deal-last-checked"[\s\S]{0,1500}?<time dateTime="([^"]+)">([^<]+)<\/time>/);
  if (!checked || !Number.isFinite(Date.parse(checked[1])) || !/IST$/.test(checked[2].trim())) fail(file, 'missing "last checked <date/time IST>"');
  if (!/Affiliate Disclosure/.test(html)) fail(file, 'missing affiliate disclosure');
  if (!/aria-label="Breadcrumb"/.test(html)) fail(file, 'missing visible breadcrumb');
  const article = html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? '';
  for (const img of article.match(/<img [^>]*>/g) ?? []) {
    const decorative = /aria-hidden="true"/.test(img) && /\balt=""/.test(img);
    if (!decorative && !/\balt="[^"]+"/.test(img)) fail(file, 'product image without alt text');
    if (!/\bwidth="\d+"/.test(img) || !/\bheight="\d+"/.test(img)) fail(file, 'image without width/height');
  }

  const blocks = jsonLdBlocks(file, html);
  checkBreadcrumb(file, blocks);
  if (gone) {
    if (!h.noindex) fail(file, 'expired deal page must be noindex');
    if (blocks.some((b) => b['@type'] === 'Product')) fail(file, 'expired deal page must not carry Product/Offer markup');
    if (html.includes('data-testid="deal-outbound"')) fail(file, 'expired deal page must not show the store button');
  } else {
    checkProduct(file, blocks, expectedUrl);
    if (!NOINDEX_ALL && h.noindex) fail(file, 'live deal page is noindex');
    const out = html.match(/<a [^>]*data-testid="deal-outbound"[^>]*>/)?.[0];
    if (out && !/rel="[^"]*noopener/.test(out)) fail(file, 'outbound link needs rel noopener');
  }
  pageInfo.set(expectedUrl, { noindex: h.noindex || NOINDEX_ALL });
}

// ---------- list pages ----------
function checkListPage(file, expectedUrl) {
  const html = read(file);
  const h = head(html);
  if (!h.title) fail(file, 'missing <title>');
  if (h.canonical !== expectedUrl) fail(file, `canonical must be ${expectedUrl}, got "${h.canonical}"`);
  if (!h.description) fail(file, 'missing meta description');
  checkBreadcrumb(file, jsonLdBlocks(file, html));
  return { html, h };
}

for (const kind of ['category', 'store']) {
  const dir = path.join(OUT, 'picks', kind);
  for (const slug of listDirs(dir)) {
    const file = path.join(dir, slug, 'index.html');
    const url = `${SITE}/picks/${kind}/${slug}/`;
    const { html, h } = checkListPage(file, url);
    const cards = (html.match(/<article class="picks-card/g) ?? []).length;
    const shouldIndex = cards >= MIN_LIST && !NOINDEX_ALL;
    if (shouldIndex && h.noindex) fail(file, `${cards} deals but noindex`);
    if (!shouldIndex && !h.noindex) fail(file, `${cards} deals (< ${MIN_LIST}) but not noindex`);
    if (!/<h1[^>]*>[^<]+<\/h1>/.test(html)) fail(file, 'missing H1');
    pageInfo.set(url, { noindex: h.noindex || NOINDEX_ALL });
  }
}

// ---------- listing ----------
const listingFile = path.join(OUT, 'picks', 'index.html');
{
  const { html, h } = checkListPage(listingFile, `${SITE}/picks/`);
  const cards = (html.match(/<article class="picks-card/g) ?? []).length;
  if (prerendered && liveCount > 0 && cards === 0) fail(listingFile, '/picks/ has no deals in the static HTML');
  pageInfo.set(`${SITE}/picks/`, { noindex: h.noindex || NOINDEX_ALL });
}

// ---------- sitemap, robots, feed, 404 ----------
const sitemapFile = path.join(OUT, 'sitemap.xml');
const sitemap = fs.existsSync(sitemapFile) ? read(sitemapFile) : '';
if (!sitemap) fail(sitemapFile, 'missing sitemap.xml');
const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: m[1].match(/<loc>([^<]+)<\/loc>/)?.[1] ?? '',
  lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null,
}));
const sitemapUrls = new Set(sitemapEntries.map((e) => e.loc));
for (const { loc, lastmod } of sitemapEntries) {
  if (!loc.startsWith(`${SITE}/picks/`)) continue;
  const info = pageInfo.get(loc);
  if (!info) fail(sitemapFile, `lists ${loc}, which was not built`);
  else if (info.noindex) fail(sitemapFile, `lists noindex page ${loc}`);
  if (!lastmod || !Number.isFinite(Date.parse(lastmod))) fail(sitemapFile, `${loc} has no valid lastmod`);
}
for (const [url, info] of pageInfo) {
  if (!info.noindex && !sitemapUrls.has(url)) fail(sitemapFile, `indexable page ${url} missing from sitemap`);
}

const robotsFile = path.join(OUT, 'robots.txt');
const robots = fs.existsSync(robotsFile) ? read(robotsFile) : '';
if (!/^Sitemap: https:\/\/dhrudhi\.in\/sitemap\.xml$/m.test(robots)) fail(robotsFile, 'robots.txt must point to the sitemap');
if (!/^Allow: \/$/m.test(robots)) fail(robotsFile, 'robots.txt must allow crawling');

const rssFile = path.join(OUT, 'picks', 'deals.rss');
const rss = fs.existsSync(rssFile) ? read(rssFile) : '';
if (!rss.startsWith('<?xml') || !rss.includes('<rss version="2.0"')) fail(rssFile, 'missing or invalid RSS feed');
const rssItems = (rss.match(/<item>/g) ?? []).length;
if (rssItems > 30) fail(rssFile, `feed has ${rssItems} items (max 30)`);
if (prerendered && liveCount > 0 && rssItems !== Math.min(30, liveCount)) fail(rssFile, `feed has ${rssItems} items, expected ${Math.min(30, liveCount)}`);
for (const m of rss.matchAll(/<link>([^<]+)<\/link>/g)) {
  const url = m[1];
  if (url === `${SITE}/picks/`) continue;
  if (!pageInfo.has(url)) fail(rssFile, `links to ${url}, which was not built`);
}

if (!fs.existsSync(path.join(OUT, '404.html'))) fail(null, 'out/404.html missing');

if (errors.length > 0) {
  console.error(`ERROR: /picks SEO checks failed (${errors.length}):`);
  for (const e of errors.slice(0, 50)) console.error(` - ${e}`);
  if (errors.length > 50) console.error(` ... and ${errors.length - 50} more`);
  process.exit(1);
}

console.log(
  `/picks SEO verified: ${dealSlugs.length} deal pages, ${pageInfo.size - dealSlugs.length} list pages, ${sitemapEntries.length} sitemap URLs, ${rssItems} feed items.`,
);

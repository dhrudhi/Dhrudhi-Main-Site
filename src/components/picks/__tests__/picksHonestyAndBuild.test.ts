import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const OUT_DIR = path.join(ROOT, 'out');
const SELF_FILE = path.resolve(__dirname, 'picksHonestyAndBuild.test.ts');

const FORBIDDEN_MOCKUP_STRINGS = [
  ['1', '424'].join(','),
  ['100+', 'stores'].join(' '),
  ['10', 'minutes'].join(' '),
  ['100%', 'Price', 'Checked'].join(' '),
  ['Collector', 'Club'].join(' '),
  ['Stock', 'Pulse'].join(' '),
  ['LIMITED', 'STOCK'].join(' '),
];

const FORBIDDEN_FIXTURE_STRINGS = [
  'Preview Sample:',
  'preview-deal-1',
  'StrideRun',
  'KitchenPro',
  'LittleSteps',
];

function collectFiles(dir: string, exts: Set<string>): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

describe('Picks honesty & production build guards', () => {
  it('contains none of the forbidden mockup strings anywhere in src/', () => {
    const srcFiles = collectFiles(SRC_DIR, new Set(['.ts', '.tsx', '.css', '.js', '.jsx'])).filter(
      (f) => path.resolve(f) !== SELF_FILE,
    );

    const violations: string[] = [];
    for (const file of srcFiles) {
      const text = fs.readFileSync(file, 'utf8').toLowerCase();
      for (const token of FORBIDDEN_MOCKUP_STRINGS) {
        if (text.includes(token.toLowerCase())) {
          violations.push(`${path.relative(ROOT, file)} -> "${token}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('contains no forbidden mockup or fixture strings in out/ when production export exists', () => {
    if (!fs.existsSync(OUT_DIR) || process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1') {
      return;
    }

    const outFiles = collectFiles(OUT_DIR, new Set(['.html', '.js', '.css', '.txt', '.json']));
    const violations: string[] = [];
    for (const file of outFiles) {
      const text = fs.readFileSync(file, 'utf8').toLowerCase();
      for (const token of [...FORBIDDEN_MOCKUP_STRINGS, ...FORBIDDEN_FIXTURE_STRINGS]) {
        if (text.includes(token.toLowerCase())) {
          violations.push(`${path.relative(ROOT, file)} -> "${token}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('every internal link in out/picks/index.html resolves to an existing file in out/', () => {
    const picksHtmlPath = path.join(OUT_DIR, 'picks', 'index.html');
    if (!fs.existsSync(picksHtmlPath)) {
      return;
    }

    const html = fs.readFileSync(picksHtmlPath, 'utf8');
    const hrefMatches = Array.from(html.matchAll(/<a[^>]*\bhref="(\/[^"]*)"/g));
    const unresolved: string[] = [];

    for (const match of hrefMatches) {
      const rawHref = match[1];
      const cleanPath = rawHref.split('#')[0].split('?')[0];
      if (!cleanPath || cleanPath.startsWith('/_next/')) continue;

      const rel = cleanPath.replace(/^\/+/, '');
      const candidates = [
        path.join(OUT_DIR, rel),
        path.join(OUT_DIR, rel, 'index.html'),
        path.join(OUT_DIR, `${rel.replace(/\/+$/, '')}.html`),
      ];
      const exists = candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
      if (!exists) {
        unresolved.push(rawHref);
      }
    }

    expect(unresolved).toEqual([]);
  });

  it('contains no "partner", "official", or "verified stores" wording in rendered /picks HTML', () => {
    const picksHtmlPath = path.join(OUT_DIR, 'picks', 'index.html');
    if (!fs.existsSync(picksHtmlPath)) {
      return;
    }

    const html = fs.readFileSync(picksHtmlPath, 'utf8').toLowerCase();
    const disallowed = ['partner', 'official', 'verified stores'];
    const violations = disallowed.filter((word) => html.includes(word));
    expect(violations).toEqual([]);
  });

  it('enforces hero and logo asset size budgets in public/picks/', () => {
    const picksDir = path.join(ROOT, 'public', 'picks');
    for (const w of [800, 1200, 1800]) {
      const f = path.join(picksDir, `hero-${w}.webp`);
      expect(fs.existsSync(f)).toBe(true);
      expect(fs.statSync(f).size).toBeLessThan(250 * 1024);
    }

    const logosDir = path.join(picksDir, 'logos');
    for (const fname of fs.readdirSync(logosDir)) {
      if (fname.endsWith('.webp')) {
        expect(fs.statSync(path.join(logosDir, fname)).size).toBeLessThan(25 * 1024);
      }
    }
  });

  it('production out/ has no unverified/missing mark files, no Amazon wordmark, and no unverified <img> tags', () => {
    if (!fs.existsSync(OUT_DIR) || process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1') {
      return;
    }

    const manifestPath = path.join(ROOT, 'public', 'picks', 'logos', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const outLogosDir = path.join(OUT_DIR, 'picks', 'logos');

    if (fs.existsSync(outLogosDir)) {
      const present = fs.readdirSync(outLogosDir);
      expect(present.some((f) => f.toLowerCase().includes('amazon-wordmark'))).toBe(false);
      expect(present).not.toContain('amazon.png');
      expect(present).not.toContain('amazon.webp');

      for (const [key, entry] of Object.entries(manifest)) {
        if (key.startsWith('_') || !entry || typeof entry !== 'object') continue;
        const val = entry as { file?: string | null; status?: string };
        if (val.status !== 'official' && val.file) {
          expect(present).not.toContain(path.basename(val.file));
        }
      }
    }

    const picksHtml = fs.readFileSync(path.join(OUT_DIR, 'picks', 'index.html'), 'utf8');
    for (const [key, entry] of Object.entries(manifest)) {
      if (key.startsWith('_') || !entry || typeof entry !== 'object') continue;
      const val = entry as { file?: string | null; status?: string };
      if (val.status !== 'official' && val.file) {
        expect(picksHtml).not.toContain(val.file);
      }
    }
  });

  it('exports all legal/info routes, sitemap.xml, robots.txt, and /picks noindex when NEXT_PUBLIC_PICKS_NOINDEX is default true', () => {
    if (!fs.existsSync(OUT_DIR)) {
      return;
    }

    const requiredRoutes = [
      'about/index.html',
      'contact/index.html',
      'privacy/index.html',
      'affiliate-disclosure/index.html',
      'terms/index.html',
      'editorial-policy/index.html',
      'sitemap.xml',
      'robots.txt',
    ];
    for (const rel of requiredRoutes) {
      expect(fs.existsSync(path.join(OUT_DIR, rel))).toBe(true);
    }

    if (process.env.NEXT_PUBLIC_PICKS_NOINDEX !== 'false') {
      const robotsTxt = fs.readFileSync(path.join(OUT_DIR, 'robots.txt'), 'utf8');
      expect(robotsTxt).toContain('Disallow: /picks/');

      const picksHtml = fs.readFileSync(path.join(OUT_DIR, 'picks', 'index.html'), 'utf8');
      expect(picksHtml).toContain('noindex');
    }
  });
});

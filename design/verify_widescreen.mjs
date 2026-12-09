import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const SCREENS_DIR = path.join(ROOT, 'design', 'screens');
fs.mkdirSync(SCREENS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(OUT_DIR, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath = filePath + '.html';
      }
      if (!fs.existsSync(filePath)) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function main() {
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/picks/`;
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    [390, 844],
    [1280, 800],
    [1440, 918],
    [1920, 1080],
    [2560, 1440],
    [3440, 1440],
  ];

  try {
    for (const [w, h] of viewports) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) window.__cls += e.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });

      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);

      const stats = await page.evaluate((vw) => {
        const rootFont = getComputedStyle(document.documentElement).fontSize;
        const container = document.querySelector('[data-landmark="trust-strip"]');
        const cr = container ? container.getBoundingClientRect() : null;
        const heroImg = document.querySelector('img[srcset*="hero-native-560.webp"]');
        const heroCs = heroImg ? getComputedStyle(heroImg) : null;
        const pick = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { top: Math.round(r.top), height: Math.round(r.height), left: Math.round(r.left), width: Math.round(r.width) };
        };
        return {
          vw,
          rootFont,
          containerW: cr ? Math.round(cr.width) : 0,
          fillPct: cr ? Number(((cr.width / vw) * 100).toFixed(1)) : 0,
          cls: Number((window.__cls || 0).toFixed(4)),
          heroMixBlend: heroCs?.mixBlendMode,
          heroLoaded: Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0),
          landmarks: vw === 1440 ? {
            'announcement-bar': pick('[data-landmark="announcement-bar"]'),
            header: pick('[data-landmark="header"]'),
            'hero-headline': pick('[data-landmark="hero-headline"]'),
            'hero-cta': pick('[data-landmark="hero-cta"]'),
            'trust-strip': pick('[data-landmark="trust-strip"]'),
            'section-header': pick('[data-landmark="section-header"]'),
            'card-grid': pick('[data-landmark="card-grid"]'),
          } : undefined,
        };
      }, w);

      await page.screenshot({ path: path.join(SCREENS_DIR, `pass5-w${w}.png`), fullPage: false });
      console.log(`w=${w}:`, JSON.stringify(stats));
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const DIFF_DIR = path.join(ROOT, 'design', 'diffs');
fs.mkdirSync(DIFF_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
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
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function main() {
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/picks/`;

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  try {
    // 1440x918 desktop capture (matches cropped reference aspect)
    const context = await browser.newContext({ viewport: { width: 1440, height: 918 } });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      const waitImgs = Promise.all(
        Array.from(document.images)
          .filter((img) => img.loading !== 'lazy' && !img.complete)
          .map(
            (img) =>
              new Promise((res) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
              }),
          ),
      );
      await Promise.race([waitImgs, new Promise((res) => setTimeout(res, 1000))]);
    });
    await page.waitForTimeout(200);

    await page.screenshot({ path: path.join(DIFF_DIR, 'picks-1440.png'), fullPage: false });

    const landmarks = await page.evaluate(() => {
      const names = [
        'announcement-bar',
        'header',
        'hero-headline',
        'hero-cta',
        'trust-strip',
        'section-header',
        'card-grid',
        'store-strip',
      ];
      const out = {};
      for (const name of names) {
        const el = document.querySelector(`[data-landmark="${name}"]`);
        if (el) {
          const r = el.getBoundingClientRect();
          out[name] = {
            top: Math.round(r.top),
            height: Math.round(r.height),
            left: Math.round(r.left),
            width: Math.round(r.width),
          };
        }
      }
      return out;
    });

    console.log('1440px Landmarks:', JSON.stringify(landmarks, null, 2));

    // Mobile 390x844 capture + CLS/LCP/scroll check
    const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.addInitScript(() => {
      window.__cls = 0;
      window.__lcp = 0;
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__cls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length) window.__lcp = entries[entries.length - 1].startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {}
    });
    await mobilePage.goto(baseUrl, { waitUntil: 'networkidle' });
    await mobilePage.evaluate(async () => {
      await document.fonts.ready;
      const waitImgs = Promise.all(
        Array.from(document.images)
          .filter((img) => img.loading !== 'lazy' && !img.complete)
          .map(
            (img) =>
              new Promise((res) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
              }),
          ),
      );
      await Promise.race([waitImgs, new Promise((res) => setTimeout(res, 1000))]);
    });
    await mobilePage.waitForTimeout(200);
    await mobilePage.screenshot({ path: path.join(DIFF_DIR, 'picks-390.png'), fullPage: true });

    const mobilePerf = await mobilePage.evaluate(() => {
      window.scrollTo(500, 0);
      const scrollXAfterAttempt = window.scrollX;
      window.scrollTo(0, 0);
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return {
        scrollXAfterAttempt,
        bodyWidth: Math.round(document.body.getBoundingClientRect().width),
        innerWidth: window.innerWidth,
        cls: Number((window.__cls || 0).toFixed(4)),
        fcpMs: fcp ? Math.round(fcp.startTime) : null,
        lcpMs: window.__lcp ? Math.round(window.__lcp) : null,
        domInteractiveMs: nav ? Math.round(nav.domInteractive) : null,
      };
    });
    console.log('Mobile metrics:', JSON.stringify(mobilePerf, null, 2));

    // Landmark +/-4px assertions (1440px reference)
    const expected = {
      'announcement-bar': { top: 0, height: 58 },
      header: { top: 58, height: 66 },
      'hero-headline': { top: 128, height: 86, left: 208 },
      'hero-cta': { top: 299, height: 38, left: 208 },
      'trust-strip': { top: 389, height: 56, left: 208, width: 1024 },
      'section-header': { top: 488, height: 41, left: 208, width: 1024 },
      'card-grid': { top: 544, left: 208, width: 1024 },
    };

    const failures = [];
    for (const [name, exp] of Object.entries(expected)) {
      const act = landmarks[name];
      if (!act) {
        failures.push(`Missing landmark ${name}`);
        continue;
      }
      for (const [prop, val] of Object.entries(exp)) {
        const delta = Math.abs(act[prop] - val);
        if (delta > 4) {
          failures.push(`${name}.${prop}: expected ${val} (+/-4), got ${act[prop]} (delta=${delta})`);
        }
      }
    }
    if (failures.length > 0 || mobilePerf.scrollXAfterAttempt > 0) {
      console.error('Visual/landmark assertion failures:', { failures, mobilePerf });
      process.exitCode = 1;
    } else {
      console.log('ALL 1440px landmarks passed within +/-4px and 390px mobile has 0 horizontal scroll!');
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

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

async function checkViewport(browser, baseUrl, width, height, shotName) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);

  const report = await page.evaluate((vw) => {
    const ctaTops = Array.from(
      document.querySelectorAll('[data-landmark="card-grid"] a.picks-btn-ripple'),
    ).map((el) => Math.round(el.getBoundingClientRect().top));

    const disclosures = Array.from(
      document.querySelectorAll('[data-testid="deal-disclosure"]'),
    ).map((el) => {
      const cs = getComputedStyle(el);
      return {
        text: el.textContent?.trim(),
        scrollW: el.scrollWidth,
        clientW: el.clientWidth,
        textOverflow: cs.textOverflow,
        height: Math.round(el.getBoundingClientRect().height),
      };
    });

    const cardLogoHeights = Array.from(
      document.querySelectorAll('[data-landmark="card-grid"] article img[src*="/picks/logos/"]'),
    ).map((el) => ({
      src: el.getAttribute('src'),
      h: Math.round(el.getBoundingClientRect().height * 10) / 10,
    }));

    // Check if any element in top-left 240x340 has a blue-grey background
    const blueGreyTopLeft = [];
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.left < 240 && r.top < 340 && r.width <= 320 && r.height <= 400) {
        const bg = getComputedStyle(el).backgroundColor;
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (m && Number(m[3]) > Number(m[1]) + 10) {
          blueGreyTopLeft.push({ tag: el.tagName, bg, rect: [r.left, r.top, r.width, r.height] });
        }
      }
    }

    const expiryText =
      document.querySelector('[data-testid="deal-expiry"]')?.textContent?.trim() ?? null;

    return { vw, ctaTops, disclosures, cardLogoHeights, blueGreyTopLeft, expiryText };
  }, width);

  await page.screenshot({ path: path.join(SCREENS_DIR, shotName), fullPage: true });
  await ctx.close();
  return report;
}

async function main() {
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/picks/`;
  const browser = await chromium.launch({ headless: true });

  try {
    const r1440 = await checkViewport(browser, baseUrl, 1440, 918, 'launch-preview-1440.png');
    const r1280 = await checkViewport(browser, baseUrl, 1280, 800, 'launch-preview-1280.png');
    const r390 = await checkViewport(browser, baseUrl, 390, 844, 'launch-preview-390.png');

    for (const [label, rep] of [
      ['1440', r1440],
      ['1280', r1280],
    ]) {
      const minY = Math.min(...rep.ctaTops);
      const maxY = Math.max(...rep.ctaTops);
      console.log(`[${label}] Claim Deal tops:`, rep.ctaTops, `spread=${maxY - minY}px`);
      if (maxY - minY > 1) {
        throw new Error(`[${label}] Claim Deal baseline spread ${maxY - minY}px > 1px`);
      }
      for (const d of rep.disclosures) {
        if (d.textOverflow === 'ellipsis' || d.scrollW > d.clientW + 1) {
          throw new Error(`[${label}] Disclosure truncated: ${JSON.stringify(d)}`);
        }
      }
      console.log(`[${label}] Card logo heights:`, rep.cardLogoHeights);
      console.log(`[${label}] Blue-grey top-left elements:`, rep.blueGreyTopLeft);
      console.log(`[${label}] Expiry text:`, rep.expiryText);
    }
    console.log('[390] Expiry text:', r390.expiryText);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

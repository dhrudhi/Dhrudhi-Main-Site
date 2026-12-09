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

async function capture(page, url, outFile, afterLoad) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  if (afterLoad) {
    await afterLoad(page);
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: path.join(SCREENS_DIR, outFile), fullPage: true });
  console.log('Saved', outFile);
}

async function main() {
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/picks/`;

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  try {
    for (const [label, vp] of [
      ['1440', { width: 1440, height: 918 }],
      ['390', { width: 390, height: 844 }],
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();

      // (a) fixture grid
      await capture(page, baseUrl, `a-fixture-grid-${label}.png`);

      // (b) card hover (card 1) and keyboard-focus (card 2 Claim Deal)
      await capture(page, baseUrl, `b-hover-focus-${label}.png`, async (p) => {
        const cards = p.locator('[data-landmark="card-grid"] article');
        await cards.nth(0).hover();
        await cards.nth(1).locator('a:has-text("Claim Deal")').focus();
      });

      // (c) empty
      await capture(page, `${baseUrl}?__state=empty`, `c-empty-${label}.png`);

      // (d) loading
      await capture(page, `${baseUrl}?__state=loading`, `d-loading-${label}.png`);

      // (e) error
      await capture(page, `${baseUrl}?__state=error`, `e-error-${label}.png`);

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

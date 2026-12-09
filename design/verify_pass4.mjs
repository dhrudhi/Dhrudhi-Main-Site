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
  const mode = process.argv[2] || 'preview'; // 'preview' or 'prod'
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/picks/`;
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1440 screenshot + LCP/CLS check
    const ctx1440 = await browser.newContext({ viewport: { width: 1440, height: 918 } });
    const page1440 = await ctx1440.newPage();
    await page1440.addInitScript(() => {
      window.__cls = 0;
      window.__lcpTag = null;
      window.__lcpSrc = null;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last?.element) {
          window.__lcpTag = last.element.tagName;
          window.__lcpSrc = last.element.currentSrc || last.element.getAttribute('src') || null;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });

    await page1440.goto(baseUrl, { waitUntil: 'networkidle' });
    await page1440.evaluate(() => document.fonts.ready);
    await page1440.waitForTimeout(450);

    const metrics1440 = await page1440.evaluate(() => {
      const heroImg = document.querySelector('img[srcset*="hero-native-560.webp"]');
      return {
        cls: Number((window.__cls || 0).toFixed(4)),
        lcpTag: window.__lcpTag,
        lcpSrc: window.__lcpSrc,
        heroLoaded: Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0),
        animCount: document.getAnimations().length,
      };
    });
    console.log(`[${mode}] 1440 metrics:`, JSON.stringify(metrics1440));
    if (metrics1440.cls > 0.01) {
      throw new Error(`CLS too high: ${metrics1440.cls}`);
    }
    if (!metrics1440.heroLoaded) {
      throw new Error('Hero image did not load cleanly');
    }

    const shot1440 = mode === 'preview' ? 'pass4-preview-marks-1440.png' : 'pass4-prod-text-1440.png';
    await page1440.screenshot({ path: path.join(SCREENS_DIR, shot1440), fullPage: true });
    await ctx1440.close();

    // 2. Mobile 390 screenshot
    const ctx390 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page390 = await ctx390.newPage();
    await page390.goto(baseUrl, { waitUntil: 'networkidle' });
    await page390.evaluate(() => document.fonts.ready);
    await page390.waitForTimeout(450);
    const shot390 = mode === 'preview' ? 'pass4-preview-marks-390.png' : 'pass4-prod-text-390.png';
    await page390.screenshot({ path: path.join(SCREENS_DIR, shot390), fullPage: true });
    await ctx390.close();

    // 3. Reduced motion test + 6s hero-motion.webm (preview mode only)
    if (mode === 'preview') {
      const redCtx = await browser.newContext({
        viewport: { width: 1440, height: 918 },
        reducedMotion: 'reduce',
      });
      const redPage = await redCtx.newPage();
      await redPage.goto(baseUrl, { waitUntil: 'networkidle' });
      await redPage.waitForTimeout(200);
      const redAnims = await redPage.evaluate(() => document.getAnimations().length);
      console.log(`[${mode}] reducedMotion document.getAnimations().length:`, redAnims);
      if (redAnims !== 0) {
        throw new Error(`Expected 0 animations under reducedMotion, got ${redAnims}`);
      }
      await redCtx.close();

      // Record 6s hero-motion.webm at 1440x918
      const vidDir = path.join(SCREENS_DIR, '_tmp_vid');
      fs.mkdirSync(vidDir, { recursive: true });
      const vidCtx = await browser.newContext({
        viewport: { width: 1440, height: 918 },
        recordVideo: { dir: vidDir, size: { width: 1440, height: 918 } },
      });
      const vidPage = await vidCtx.newPage();
      await vidPage.goto(baseUrl, { waitUntil: 'networkidle' });
      await vidPage.evaluate(() => document.fonts.ready);
      await vidPage.mouse.move(900, 260, { steps: 15 });
      await vidPage.waitForTimeout(3000);
      await vidPage.mouse.move(1150, 320, { steps: 15 });
      await vidPage.waitForTimeout(3000);
      const video = vidPage.video();
      await vidCtx.close();
      if (video) {
        const vidPath = await video.path();
        const dest = path.join(SCREENS_DIR, 'hero-motion.webm');
        fs.copyFileSync(vidPath, dest);
        fs.rmSync(vidDir, { recursive: true, force: true });
        console.log('Saved hero-motion.webm:', (fs.statSync(dest).size / 1024).toFixed(1), 'KB');
      }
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

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const DIFF_DIR = path.join(ROOT, 'design', 'diffs');
fs.mkdirSync(DIFF_DIR, { recursive: true });

const FIDELITY_STRINGS = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'design', 'fidelity-strings.json'), 'utf8'),
);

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

async function measureBoxes(page) {
  return page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.left),
        y: Math.round(r.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
      };
    };
    const cards = Array.from(document.querySelectorAll('[data-landmark="card-grid"] article')).map(
      (card) => {
        const cr = card.getBoundingClientRect();
        const title = card.querySelector('h3')?.getBoundingClientRect();
        const price = card.querySelector('[data-testid="deal-price"]')?.getBoundingClientRect();
        const btn = card.querySelector('a.picks-btn-ripple')?.getBoundingClientRect();
        const disc = card.querySelector('[data-testid="deal-disclosure"]')?.getBoundingClientRect();
        return {
          card: { x: Math.round(cr.left), y: Math.round(cr.top), w: Math.round(cr.width), h: Math.round(cr.height) },
          title: title ? { x: Math.round(title.left), y: Math.round(title.top), w: Math.round(title.width), h: Math.round(title.height) } : null,
          price: price ? { x: Math.round(price.left), y: Math.round(price.top), w: Math.round(price.width), h: Math.round(price.height) } : null,
          button: btn ? { x: Math.round(btn.left), y: Math.round(btn.top), w: Math.round(btn.width), h: Math.round(btn.height) } : null,
          disclosureH: disc ? Math.round(disc.height) : 0,
        };
      },
    );
    return {
      announcement: pick('[data-landmark="announcement-bar"]'),
      header: pick('[data-landmark="header"]'),
      headline: pick('[data-landmark="hero-headline"]'),
      subtext: pick('[data-landmark="hero-subtext"]'),
      heroCta: pick('[data-landmark="hero-cta"]'),
      trustStrip: pick('[data-landmark="trust-strip"]'),
      sectionHeader: pick('[data-landmark="section-header"]'),
      cardGrid: pick('[data-landmark="card-grid"]'),
      storeStrip: pick('[data-landmark="store-strip"]'),
      cards,
    };
  });
}

async function main() {
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/picks/`;
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Honest-copy mode capture (1440x918)
    const honestCtx = await browser.newContext({ viewport: { width: 1440, height: 918 } });
    const honestPage = await honestCtx.newPage();
    await honestPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await honestPage.evaluate(() => document.fonts.ready);
    await honestPage.waitForTimeout(250);
    await honestPage.screenshot({
      path: path.join(DIFF_DIR, 'picks-honest-1440.png'),
      fullPage: false,
    });
    const honestBoxes = await measureBoxes(honestPage);
    await honestCtx.close();

    // Measure exact px added by the disclosure line on cards
    const cardHeightWithDisc = honestBoxes.cards[1]?.card?.h ?? 0;
    const discMeasureCtx = await browser.newContext({ viewport: { width: 1440, height: 918 } });
    const discPage = await discMeasureCtx.newPage();
    await discPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await discPage.evaluate(() => {
      document.querySelectorAll('[data-testid="deal-disclosure"]').forEach((el) => el.remove());
    });
    const withoutDiscBoxes = await measureBoxes(discPage);
    const cardHeightWithoutDisc = withoutDiscBoxes.cards[1]?.card?.h ?? 0;
    await discMeasureCtx.close();

    // 2. Fidelity mode capture (runtime overrides in Playwright only)
    const fidCtx = await browser.newContext({ viewport: { width: 1440, height: 918 } });
    const fidPage = await fidCtx.newPage();
    await fidPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await fidPage.evaluate(() => document.fonts.ready);

    await fidPage.evaluate((strings) => {
      const annBar = document.querySelector('[data-landmark="announcement-bar"]');
      if (annBar) {
        const spans = annBar.querySelectorAll('span');
        if (spans[1]) spans[1].textContent = strings.announcement;
        if (spans[2]) spans[2].textContent = strings.announcementSub;
      }

      const nav = document.querySelector('header nav');
      if (nav) {
        const firstLink = nav.querySelector('a');
        if (firstLink) {
          const span = firstLink.querySelector('span');
          if (span) span.textContent = strings.headerBtn1;
        }
        const clone = document.createElement('a');
        clone.href = '#channel';
        clone.className =
          'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#b29c62] text-[#191917] text-xs font-semibold shadow-xs';
        clone.style.background = 'linear-gradient(135deg, #f5dc88 0%, #e4c26b 100%)';
        clone.textContent = `★ ${strings.headerBtn2}`;
        nav.appendChild(clone);
      }

      const subtext = document.querySelector('[data-landmark="hero-subtext"]');
      if (subtext) subtext.textContent = strings.heroSubtext;

      const trustUl = document.querySelector('[data-landmark="trust-strip"] ul');
      if (trustUl) {
        trustUl.className = 'w-full grid grid-cols-4 divide-x divide-[#e2d4b5]';
        const lis = Array.from(trustUl.querySelectorAll('li'));
        lis.forEach((li, i) => {
          const sp = li.querySelector('span');
          if (sp && strings.trustItems[i]) sp.textContent = strings.trustItems[i];
        });
        if (lis.length < 4 && lis[0]) {
          const li4 = lis[0].cloneNode(true);
          const sp4 = li4.querySelector('span');
          if (sp4) sp4.textContent = strings.trustItems[3];
          trustUl.appendChild(li4);
        }
      }

      const secHeader = document.querySelector('[data-landmark="section-header"]');
      if (secHeader) {
        const h2 = secHeader.querySelector('h2');
        if (h2) h2.textContent = strings.sectionTitle;
        const chips = Array.from(secHeader.querySelectorAll('button'));
        chips.forEach((btn, i) => {
          if (strings.chips[i]) btn.textContent = strings.chips[i];
        });
      }

      const cards = Array.from(document.querySelectorAll('[data-landmark="card-grid"] article'));
      cards.forEach((card, i) => {
        const cfg = strings.cards[i];
        if (!cfg) return;
        const badge = card.querySelector('[data-testid="deal-badge"]');
        if (badge) badge.textContent = cfg.badge;
        const brand = card.querySelector('[data-testid="deal-brand"]');
        if (brand) brand.remove();
        const titleLink = card.querySelector('h3 a');
        if (titleLink) titleLink.textContent = cfg.title;
        const priceEl = card.querySelector('[data-testid="deal-price"]');
        if (priceEl) priceEl.textContent = cfg.price;
        const mrpEl = card.querySelector('[data-testid="deal-mrp"]');
        if (mrpEl) mrpEl.remove();
        const couponEl = card.querySelector('[data-testid="deal-coupon"]');
        if (couponEl) couponEl.remove();

        if (i === 0) {
          // Force card 1 hover state
          card.style.transform = 'translateY(-4px)';
          card.style.borderColor = '#b29c62';
          card.style.boxShadow = '0 14px 30px -8px rgba(146, 102, 29, 0.24), 0 0 0 1px #b29c62';
          const expiryEl = card.querySelector('[data-testid="deal-expiry"] span');
          if (expiryEl && cfg.countdown) expiryEl.textContent = cfg.countdown;
        }
      });

      const storeStrip = document.querySelector('[data-landmark="store-strip"]');
      if (storeStrip) {
        const ctaSpan = storeStrip.querySelector('[data-testid="store-view-all"] span');
        if (ctaSpan) ctaSpan.textContent = strings.storeCta;
      }
    }, FIDELITY_STRINGS);

    await fidPage.waitForTimeout(250);
    await fidPage.screenshot({
      path: path.join(DIFF_DIR, 'picks-fidelity-1440.png'),
      fullPage: false,
    });
    const fidelityBoxes = await measureBoxes(fidPage);
    await fidCtx.close();

    fs.writeFileSync(
      path.join(DIFF_DIR, 'build-boxes.json'),
      JSON.stringify(
        {
          honestBoxes,
          fidelityBoxes,
          disclosureHeightImpact: {
            cardHeightWithDisclosure: cardHeightWithDisc,
            cardHeightWithoutDisclosure: cardHeightWithoutDisc,
            deltaPx: cardHeightWithDisc - cardHeightWithoutDisc,
            disclosureElementHeightPx: honestBoxes.cards[1]?.disclosureH ?? 0,
          },
        },
        null,
        2,
      ),
    );
    console.log('Saved build-boxes.json, picks-honest-1440.png, picks-fidelity-1440.png');
    console.log(
      'Disclosure impact:',
      JSON.stringify({
        withDisc: cardHeightWithDisc,
        withoutDisc: cardHeightWithoutDisc,
        deltaPx: cardHeightWithDisc - cardHeightWithoutDisc,
        elementH: honestBoxes.cards[1]?.disclosureH ?? 0,
      }),
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

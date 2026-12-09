import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const OUT = path.resolve('out');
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

const srv = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  let fp = path.join(OUT, u);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
  if (!fs.existsSync(fp)) {
    res.statusCode = 404;
    res.end();
    return;
  }
  res.setHeader('Content-Type', MIME[path.extname(fp)] || 'application/octet-stream');
  fs.createReadStream(fp).pipe(res);
});

srv.listen(0, '127.0.0.1', () => {
  const { port } = srv.address();
  const outPath = path.resolve('design/diffs/lighthouse-mobile.json');
  try {
    execSync(
      `npx --yes lighthouse http://127.0.0.1:${port}/picks/ --output=json --output-path="${outPath}" --chrome-flags="--headless=new --disable-gpu --no-sandbox" --only-categories=performance,accessibility,best-practices,seo --quiet`,
      {
        stdio: 'inherit',
        env: {
          ...process.env,
          CHROME_PATH: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        },
        timeout: 90000,
      },
    );
    const r = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    for (const [k, v] of Object.entries(r.categories)) {
      console.log(`${k}: ${Math.round(v.score * 100)}`);
    }
    console.log('CLS:', r.audits['cumulative-layout-shift']?.displayValue);
  } finally {
    srv.close();
  }
});

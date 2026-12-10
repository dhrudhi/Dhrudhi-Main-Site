// Build-time export of published deals for the static /picks pages.
//
// Reads `publishedDeals` through the public Firestore REST API (the same read the browser
// already does: status == PUBLISHED, pages of 50), plus the previous build's
// /picks/deals-index.json so deals that dropped out keep their page for 30 days.
// Writes .picks-data/snapshot.json, which src/lib/deals/picksSnapshot.ts turns into pages.
//
// Free tier only: no service account, no Cloud Functions. Env:
//   PICKS_SNAPSHOT=skip          write an empty snapshot (offline builds; pages fall back to runtime loading)
//   PICKS_STATE_URL=<url|none>   previous deals-index.json (default https://dhrudhi.in/picks/deals-index.json)
//   PICKS_FIXTURE=<path>         read raw docs from a local JSON file instead of Firestore (tests)
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), '.picks-data');
const OUT_FILE = path.join(OUT_DIR, 'snapshot.json');
const PAGE_SIZE = 50; // firestore.rules: list limit <= 50
const MAX_PAGES = 40; // hard stop at 2,000 docs per build (keeps reads far below the free 50k/day)

const projectId = (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'dhrudhi-labs-website').trim();
const stateUrl = (process.env.PICKS_STATE_URL || 'https://dhrudhi.in/picks/deals-index.json').trim();

function decodeValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decodeValue);
  if ('mapValue' in v) return decodeFields(v.mapValue.fields || {});
  return null;
}

function decodeFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields)) out[k] = decodeValue(v);
  return out;
}

async function fetchJson(url, init, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url, init);
      return res;
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw lastError;
}

async function fetchPublishedDocs() {
  // No API key: the browser key may be referrer-restricted, and firestore.rules already allow this read.
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
  const docs = [];
  let cursor = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const structuredQuery = {
      from: [{ collectionId: 'publishedDeals' }],
      where: {
        fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'PUBLISHED' } },
      },
      orderBy: [
        { field: { fieldPath: 'publishedAt' }, direction: 'DESCENDING' },
        { field: { fieldPath: '__name__' }, direction: 'DESCENDING' },
      ],
      limit: PAGE_SIZE,
      ...(cursor ? { startAt: { values: cursor, before: false } } : {}),
    };
    const res = await fetchJson(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ structuredQuery }),
    });
    if (!res.ok) {
      throw new Error(`Firestore runQuery failed: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    }
    const rows = (await res.json()).filter((r) => r.document);
    for (const r of rows) {
      docs.push({ id: r.document.name.split('/').pop(), data: decodeFields(r.document.fields || {}) });
    }
    if (rows.length < PAGE_SIZE) return docs;
    const last = rows[rows.length - 1].document;
    cursor = [last.fields.publishedAt, { referenceValue: last.name }];
  }
  console.warn(`[picks] stopped after ${MAX_PAGES} pages (${docs.length} docs).`);
  return docs;
}

async function fetchPreviousState() {
  if (!stateUrl || stateUrl === 'none') return null;
  if (!/^https?:/.test(stateUrl)) {
    return fs.existsSync(stateUrl) ? JSON.parse(fs.readFileSync(stateUrl, 'utf8')) : null;
  }
  const res = await fetchJson(stateUrl, { headers: { accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Previous deals index unavailable: HTTP ${res.status}`);
  const text = await res.text();
  try {
    const parsed = JSON.parse(text);
    return parsed && parsed.version === 1 && Array.isArray(parsed.deals) ? parsed : null;
  } catch {
    // Before the first SEO deploy the URL serves an HTML page; treat as "no previous state".
    return null;
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const generatedAt = new Date().toISOString();

  if (process.env.PICKS_SNAPSHOT === 'skip') {
    fs.writeFileSync(OUT_FILE, JSON.stringify({ generatedAt, source: 'skipped', docs: [], previous: null }));
    console.log('[picks] snapshot skipped (PICKS_SNAPSHOT=skip): deal pages will not be pre-rendered.');
    return;
  }

  const docs = process.env.PICKS_FIXTURE
    ? JSON.parse(fs.readFileSync(process.env.PICKS_FIXTURE, 'utf8'))
    : await fetchPublishedDocs();
  const previous = await fetchPreviousState();

  // Guard against deploying an empty site because of a transient problem.
  const previousLive = previous ? previous.deals.filter((d) => d.state === 'live').length : 0;
  if (docs.length === 0 && previousLive >= 5 && process.env.PICKS_ALLOW_EMPTY !== '1') {
    throw new Error(
      `Firestore returned 0 published deals but the live site has ${previousLive}. Refusing to build an empty catalogue (set PICKS_ALLOW_EMPTY=1 to override).`,
    );
  }

  fs.writeFileSync(
    OUT_FILE,
    JSON.stringify({ generatedAt, source: process.env.PICKS_FIXTURE ? 'fixture' : 'firestore', docs, previous }),
  );
  console.log(
    `[picks] snapshot: ${docs.length} published docs, previous index ${previous ? `${previous.deals.length} entries` : 'none'}.`,
  );
}

main().catch((err) => {
  console.error(`[picks] ERROR: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});

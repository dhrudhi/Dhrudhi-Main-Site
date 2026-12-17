import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'out');
if (!fs.existsSync(outDir)) {
  console.error('ERROR: out/ directory not found after build.');
  process.exit(1);
}

// Prune unverified/missing mark files from production out/picks/logos/ so only official marks ship
const logosDir = path.join(outDir, 'picks', 'logos');
const manifestPath = path.join(logosDir, 'manifest.json');
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const allowedFiles = new Set(['manifest.json']);
  for (const [key, val] of Object.entries(manifest)) {
    if (key.startsWith('_') || !val || typeof val !== 'object') continue;
    if (val.status === 'official') {
      if (val.file) allowedFiles.add(path.basename(val.file));
      if (val.horizontalFile) allowedFiles.add(path.basename(val.horizontalFile));
    }
  }
  for (const fname of fs.readdirSync(logosDir)) {
    if (!allowedFiles.has(fname)) {
      fs.unlinkSync(path.join(logosDir, fname));
    }
  }
}

const forbiddenMockupStrings = [
  ['1', '424'].join(','),
  '100+ stores',
  '10 minutes',
  '100% Price Checked',
  'Collector Club',
  'Stock Pulse',
  'LIMITED STOCK',
];

const forbiddenFixtureStrings = [
  'Preview Sample:',
  'preview-deal-1',
  'preview-wireless-earbuds',
  'StrideRun',
  'KitchenPro',
  'LittleSteps',
];

const textExtensions = new Set(['.html', '.js', '.css', '.txt', '.json']);

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (textExtensions.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

// Deal text from the collector (titles, offer text) is rendered into out/picks/** at build time.
// A product title may legitimately contain e.g. "10 minutes"; the mockup-copy ban targets our own copy,
// which picksHonestyAndBuild.test.ts already checks in src/. So a mockup token is allowed in out/picks/**
// only when it occurs in the exported deal data itself.
const dataText = (() => {
  const snapshotPath = path.resolve(process.cwd(), '.picks-data', 'snapshot.json');
  if (!fs.existsSync(snapshotPath)) return '';
  const strings = [];
  const collect = (v) => {
    if (typeof v === 'string') strings.push(v.toLowerCase());
    else if (Array.isArray(v)) v.forEach(collect);
    else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  const snap = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
  collect(snap.docs);
  collect(snap.previous);
  return strings.join('\n');
})();
const picksOutDir = path.join(outDir, 'picks') + path.sep;

const violations = [];
for (const file of walk(outDir)) {
  const content = fs.readFileSync(file, 'utf8');
  const isPicksDataFile =
    file.startsWith(picksOutDir) ||
    path.basename(file) === '404.html' ||
    file.startsWith(path.join(outDir, '404') + path.sep);
  for (const token of [...forbiddenMockupStrings, ...forbiddenFixtureStrings]) {
    if (content.toLowerCase().includes(token.toLowerCase())) {
      if (
        isPicksDataFile &&
        forbiddenMockupStrings.includes(token) &&
        dataText.includes(token.toLowerCase())
      ) {
        continue;
      }
      violations.push(`${path.relative(process.cwd(), file)} contains "${token}"`);
    }
  }
  if (content.includes('[TODO')) {
    violations.push(`${path.relative(process.cwd(), file)} contains "[TODO" placeholder`);
  }
}

if (violations.length > 0) {
  console.error('ERROR: Forbidden mockup or fixture strings found in production out/:');
  for (const v of violations) {
    console.error(` - ${v}`);
  }
  process.exit(1);
}

console.log('Production out/ verified: zero forbidden strings and zero unverified/missing mark files.');

import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'out');
if (!fs.existsSync(outDir)) {
  console.error('ERROR: out/ directory not found after build.');
  process.exit(1);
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

const violations = [];
for (const file of walk(outDir)) {
  const content = fs.readFileSync(file, 'utf8');
  for (const token of [...forbiddenMockupStrings, ...forbiddenFixtureStrings]) {
    if (content.toLowerCase().includes(token.toLowerCase())) {
      violations.push(`${path.relative(process.cwd(), file)} contains "${token}"`);
    }
  }
}

if (violations.length > 0) {
  console.error('ERROR: Forbidden mockup or fixture strings found in production out/:');
  for (const v of violations) {
    console.error(` - ${v}`);
  }
  process.exit(1);
}

console.log('Production out/ verified: zero forbidden mockup or fixture strings found.');

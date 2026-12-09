import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const OUT_DIR = path.join(ROOT, 'out');
const SELF_FILE = path.resolve(__dirname, 'picksHonestyAndBuild.test.ts');

const FORBIDDEN_MOCKUP_STRINGS = [
  ['1', '424'].join(','),
  ['100+', 'stores'].join(' '),
  ['10', 'minutes'].join(' '),
  ['100%', 'Price', 'Checked'].join(' '),
  ['Collector', 'Club'].join(' '),
  ['Stock', 'Pulse'].join(' '),
  ['LIMITED', 'STOCK'].join(' '),
];

const FORBIDDEN_FIXTURE_STRINGS = [
  'Preview Sample:',
  'preview-deal-1',
  'StrideRun',
  'KitchenPro',
  'LittleSteps',
];

function collectFiles(dir: string, exts: Set<string>): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

describe('Picks honesty & production build guards', () => {
  it('contains none of the forbidden mockup strings anywhere in src/', () => {
    const srcFiles = collectFiles(SRC_DIR, new Set(['.ts', '.tsx', '.css', '.js', '.jsx'])).filter(
      (f) => path.resolve(f) !== SELF_FILE,
    );

    const violations: string[] = [];
    for (const file of srcFiles) {
      const text = fs.readFileSync(file, 'utf8').toLowerCase();
      for (const token of FORBIDDEN_MOCKUP_STRINGS) {
        if (text.includes(token.toLowerCase())) {
          violations.push(`${path.relative(ROOT, file)} -> "${token}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('contains no forbidden mockup or fixture strings in out/ when production export exists', () => {
    if (!fs.existsSync(OUT_DIR) || process.env.NEXT_PUBLIC_PICKS_PREVIEW === '1') {
      return;
    }

    const outFiles = collectFiles(OUT_DIR, new Set(['.html', '.js', '.css', '.txt', '.json']));
    const violations: string[] = [];
    for (const file of outFiles) {
      const text = fs.readFileSync(file, 'utf8').toLowerCase();
      for (const token of [...FORBIDDEN_MOCKUP_STRINGS, ...FORBIDDEN_FIXTURE_STRINGS]) {
        if (text.includes(token.toLowerCase())) {
          violations.push(`${path.relative(ROOT, file)} -> "${token}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});

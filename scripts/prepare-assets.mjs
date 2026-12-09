import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const INCOMING_DIR = path.join(ROOT, 'design', 'assets-incoming');
const PUBLIC_PICKS = path.join(ROOT, 'public', 'picks');
const PUBLIC_LOGOS = path.join(PUBLIC_PICKS, 'logos');
const MANIFEST_PATH = path.join(PUBLIC_LOGOS, 'manifest.json');

const LOGO_SPECS = [
  { key: 'flipkart', name: 'Flipkart' },
  { key: 'myntra', name: 'Myntra' },
  { key: 'ajio', name: 'AJIO' },
  { key: 'firstcry', name: 'FirstCry' },
  { key: 'croma', name: 'Croma' },
  { key: 'nykaa', name: 'Nykaa' },
  { key: 'snapdeal', name: 'Snapdeal' },
  { key: 'tatacliq', name: 'Tata CLiQ' },
  { key: 'meesho', name: 'Meesho' },
  { key: 'jiomart', name: 'JioMart' },
];

const HERO_WIDTHS = [800, 1200, 1800];
const MAX_HERO_BYTES = 250 * 1024;
const LOGO_EXPORT_HEIGHT = 56; // 2x of 28px store strip display height

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

async function prepareHero() {
  const srcPath = path.join(INCOMING_DIR, 'hero-source.png');
  if (!fs.existsSync(srcPath)) {
    console.log('hero-source.png not found in design/assets-incoming/ — skipping hero.');
    return null;
  }

  fs.mkdirSync(PUBLIC_PICKS, { recursive: true });
  const trimmedBuf = await sharp(srcPath).trim({ threshold: 4 }).toBuffer();
  const meta = await sharp(trimmedBuf).metadata();

  // Sample 1px border ring to match hero band background
  const { data, info } = await sharp(trimmedBuf)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rs = [];
  const gs = [];
  const bs = [];
  for (let x = 0; x < info.width; x += 16) {
    for (const y of [2, info.height - 3]) {
      const idx = (y * info.width + x) * info.channels;
      rs.push(data[idx]);
      gs.push(data[idx + 1]);
      bs.push(data[idx + 2]);
    }
  }
  const edgeRgb = [median(rs), median(gs), median(bs)];
  const edgeHex = '#' + edgeRgb.map((c) => c.toString(16).padStart(2, '0')).join('');
  console.log(`Hero trimmed size: ${meta.width}x${meta.height}, sampled edge colour: ${edgeHex}`);

  for (const w of HERO_WIDTHS) {
    const outPath = path.join(PUBLIC_PICKS, `hero-${w}.webp`);
    let quality = 82;
    let buf = await sharp(trimmedBuf)
      .resize({ width: w, withoutEnlargement: false })
      .webp({ quality })
      .toBuffer();
    while (buf.length > MAX_HERO_BYTES && quality > 50) {
      quality -= 6;
      buf = await sharp(trimmedBuf)
        .resize({ width: w, withoutEnlargement: false })
        .webp({ quality })
        .toBuffer();
    }
    fs.writeFileSync(outPath, buf);
    console.log(
      `  hero-${w}.webp: ${(buf.length / 1024).toFixed(1)} KB (q=${quality})`,
    );
  }
  return edgeHex;
}

/**
 * Flood-fill near-white background connected to the borders and feather 1px edge
 * so colored logos have no white halo on cream backgrounds.
 */
async function prepareLogo(key) {
  const srcPath = path.join(INCOMING_DIR, `${key}.png`);
  if (!fs.existsSync(srcPath)) {
    return { key, exists: false, dirtyEdges: false };
  }

  fs.mkdirSync(PUBLIC_LOGOS, { recursive: true });
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const isBgCandidate = (idx) => {
    const r = buf[idx];
    const g = buf[idx + 1];
    const b = buf[idx + 2];
    const a = buf[idx + 3];
    return a < 16 || (r >= 242 && g >= 242 && b >= 242);
  };

  for (let x = 0; x < width; x++) {
    for (const y of [0, height - 1]) {
      const p = y * width + x;
      if (!visited[p] && isBgCandidate(p * channels)) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    }
  }
  for (let y = 0; y < height; y++) {
    for (const x of [0, width - 1]) {
      const p = y * width + x;
      if (!visited[p] && isBgCandidate(p * channels)) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    }
  }

  while (head < tail) {
    const p = queue[head++];
    buf[p * channels + 3] = 0;
    const x = p % width;
    const y = (p - x) / width;
    const neighbors = [
      x > 0 ? p - 1 : -1,
      x + 1 < width ? p + 1 : -1,
      y > 0 ? p - width : -1,
      y + 1 < height ? p + width : -1,
    ];
    for (const np of neighbors) {
      if (np >= 0 && !visited[np] && isBgCandidate(np * channels)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Soft 1px feather on opaque pixels touching cleared background
  let dirtyCount = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      const idx = p * channels;
      if (buf[idx + 3] === 0) continue;
      const touchesBg =
        visited[p - 1] || visited[p + 1] || visited[p - width] || visited[p + width];
      if (touchesBg) {
        const lum = (buf[idx] + buf[idx + 1] + buf[idx + 2]) / 3;
        if (lum > 225) {
          buf[idx + 3] = Math.round(buf[idx + 3] * 0.45);
          dirtyCount++;
        }
      }
    }
  }

  const trimmed = await sharp(buf, { raw: { width, height, channels } })
    .trim({ threshold: 1 })
    .resize({ height: LOGO_EXPORT_HEIGHT, withoutEnlargement: false })
    .webp({ quality: 90, alphaQuality: 100 })
    .toBuffer();

  const outPath = path.join(PUBLIC_LOGOS, `${key}.webp`);
  fs.writeFileSync(outPath, trimmed);
  const outMeta = await sharp(trimmed).metadata();
  console.log(
    `  ${key}.webp: ${outMeta.width}x${outMeta.height}, ${(trimmed.length / 1024).toFixed(1)} KB, feathered=${dirtyCount}`,
  );
  return { key, exists: true, dirtyEdges: dirtyCount > 400 };
}

async function prepareAmazonTag() {
  const stackedSrc = path.join(INCOMING_DIR, 'available-at-amazon-stacked.png');
  const horizSrc = path.join(INCOMING_DIR, 'available-at-amazon-horizontal.png');
  const result = { stacked: null, horizontal: null, warnings: [] };

  for (const [kind, src, minW, outName] of [
    ['stacked', stackedSrc, 250, 'available-at-amazon-stacked.png'],
    ['horizontal', horizSrc, 400, 'available-at-amazon-horizontal.png'],
  ]) {
    if (!fs.existsSync(src)) continue;
    const meta = await sharp(src).metadata();
    if (!meta.hasAlpha) {
      result.warnings.push(`${outName}: non-transparent background (hasAlpha=false)`);
      continue;
    }
    if ((meta.width || 0) < minW) {
      result.warnings.push(`${outName}: width ${meta.width}px < ${minW}px minimum`);
      continue;
    }
    const outPath = path.join(PUBLIC_LOGOS, outName);
    await sharp(src).png({ compressionLevel: 9 }).toFile(outPath);
    result[kind] = `/picks/logos/${outName}`;
    console.log(`  Copied ${outName} (${meta.width}x${meta.height})`);
  }
  return result;
}

async function main() {
  fs.mkdirSync(PUBLIC_LOGOS, { recursive: true });
  await prepareHero();

  const logoResults = {};
  for (const { key } of LOGO_SPECS) {
    logoResults[key] = await prepareLogo(key);
  }
  const amazonRes = await prepareAmazonTag();
  if (amazonRes.warnings.length > 0) {
    console.warn('Amazon tag warnings:', amazonRes.warnings);
  }

  let existing = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {}
  }

  const manifest = {
    _readme:
      'To go live with a mark: replace the file in public/picks/logos/ with the official partner artwork and change status from "unverified" (or "missing") to "official". Production builds render only marks with status === "official".',
    amazon: {
      file: amazonRes.stacked ?? null,
      horizontalFile: amazonRes.horizontal ?? null,
      alt: 'Available at Amazon',
      status:
        existing.amazon?.status === 'official' && amazonRes.stacked
          ? 'official'
          : amazonRes.stacked
            ? 'unverified'
            : 'missing',
      cardStamp: existing.amazon?.cardStamp === 'tag' ? 'tag' : 'text',
    },
  };

  for (const { key, name } of LOGO_SPECS) {
    const info = logoResults[key];
    const prevStatus = existing[key]?.status;
    manifest[key] = {
      file: info?.exists ? `/picks/logos/${key}.webp` : null,
      alt: name,
      status:
        prevStatus === 'official' && info?.exists
          ? 'official'
          : info?.exists
            ? 'unverified'
            : 'missing',
    };
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

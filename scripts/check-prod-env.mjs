import fs from 'node:fs';
import path from 'node:path';

if (process.env.NEXT_PUBLIC_PICKS_PREVIEW) {
  console.error(
    'ERROR: NEXT_PUBLIC_PICKS_PREVIEW must not be set during production `npm run build`.',
  );
  process.exit(1);
}

function readEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  const map = {};
  if (!fs.existsSync(envPath)) return map;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) map[m[1]] = m[2].trim();
  }
  return map;
}

const localEnv = readEnvLocal();
const getVar = (key) => (process.env[key] ?? localEnv[key] ?? '').trim();

const isStrictProd =
  process.env.NODE_ENV === 'production' ||
  process.env.REQUIRE_FIREBASE_ENV === '1' ||
  process.env.GITHUB_REF === 'refs/heads/main';

if (isStrictProd && process.env.ALLOW_UNCONFIGURED_FIREBASE !== '1') {
  const required = [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_APP_ID',
  ];
  const missing = required.filter((k) => !getVar(k));
  if (missing.length > 0) {
    console.error(
      `ERROR: Missing required Firebase config in production mode: ${missing.join(', ')}`,
    );
    process.exit(1);
  }
}

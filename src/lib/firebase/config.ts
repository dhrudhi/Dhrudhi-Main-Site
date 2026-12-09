import { initializeApp, getApps, getApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';

export interface FirebaseConfigStatus {
  configured: boolean;
  missingKeys: string[];
  emulatorHost: string | null;
  config: FirebaseOptions | null;
}

function normalizeEnv(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Reads Firebase client configuration from NEXT_PUBLIC_FIREBASE_* env vars.
 * Static property access ensures Next.js inlines values during static export.
 */
export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  const apiKey = normalizeEnv(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);
  const authDomain = normalizeEnv(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN);
  const projectId = normalizeEnv(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
  const storageBucket = normalizeEnv(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
  const messagingSenderId = normalizeEnv(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID);
  const appId = normalizeEnv(process.env.NEXT_PUBLIC_FIREBASE_APP_ID);
  const emulatorHost = normalizeEnv(process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST) || null;

  const missingKeys: string[] = [];
  if (!projectId) missingKeys.push('NEXT_PUBLIC_FIREBASE_PROJECT_ID');

  if (!emulatorHost) {
    if (!apiKey) missingKeys.push('NEXT_PUBLIC_FIREBASE_API_KEY');
    if (!authDomain) missingKeys.push('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN');
    if (!appId) missingKeys.push('NEXT_PUBLIC_FIREBASE_APP_ID');
  }

  if (missingKeys.length > 0) {
    return {
      configured: false,
      missingKeys,
      emulatorHost,
      config: null,
    };
  }

  const config: FirebaseOptions = {
    apiKey: apiKey || 'demo-emulator-api-key',
    authDomain: authDomain || `${projectId}.firebaseapp.com`,
    projectId,
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
    appId: appId || '1:000000000000:web:0000000000000000',
  };

  return {
    configured: true,
    missingKeys: [],
    emulatorHost,
    config,
  };
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfigStatus().configured;
}

/**
 * Lazily initializes the browser Firebase app singleton.
 * Returns null during SSR/static prerendering or when config is absent.
 */
export function getFirebaseApp(): FirebaseApp | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const status = getFirebaseConfigStatus();
  if (!status.configured || !status.config) {
    return null;
  }

  if (getApps().length > 0) {
    return getApp();
  }

  return initializeApp(status.config);
}

import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import { getFirebaseApp, getFirebaseConfigStatus } from './config';

let cachedDb: Firestore | null = null;
let emulatorConnected = false;

function parseEmulatorHost(rawHost: string): { host: string; port: number } | null {
  const cleaned = rawHost.replace(/^https?:\/\//i, '').trim();
  const [host, portStr] = cleaned.split(':');
  const port = Number(portStr);
  if (!host || !Number.isInteger(port) || port <= 0 || port > 65535) {
    return null;
  }
  return { host, port };
}

/**
 * Returns the lazy Firestore client singleton, or null when unconfigured
 * or executing during static prerendering.
 */
export function getFirestoreDb(): Firestore | null {
  if (cachedDb) {
    return cachedDb;
  }

  const app = getFirebaseApp();
  if (!app) {
    return null;
  }

  const db = getFirestore(app);
  const { emulatorHost } = getFirebaseConfigStatus();
  if (emulatorHost && !emulatorConnected) {
    const parsed = parseEmulatorHost(emulatorHost);
    if (parsed) {
      connectFirestoreEmulator(db, parsed.host, parsed.port);
      emulatorConnected = true;
    }
  }

  cachedDb = db;
  return cachedDb;
}

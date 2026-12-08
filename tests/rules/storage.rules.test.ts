import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteObject, getBytes, ref, updateMetadata, uploadBytes } from 'firebase/storage';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const PROJECT_ID = 'demo-dhrudhi-picks-rules';
const STORAGE_HOST = '127.0.0.1';
const STORAGE_PORT = 9199;
const APPROVED_IMAGE_PATH = 'deal-images/ab/assetsha123_contentsha456.webp';
const PRIVATE_OBJECT_PATH = 'internal/collector-secret.json';

let testEnv: RulesTestEnvironment;

describe('Storage security rules (deal-images)', () => {
  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'storage.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      storage: {
        host: STORAGE_HOST,
        port: STORAGE_PORT,
        rules,
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearStorage();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const storage = context.storage();
      const sampleBytes = new Uint8Array([82, 73, 70, 70]);
      await uploadBytes(ref(storage, APPROVED_IMAGE_PATH), sampleBytes, { contentType: 'image/webp' });
      await uploadBytes(ref(storage, PRIVATE_OBJECT_PATH), sampleBytes, { contentType: 'application/json' });
    });
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.clearStorage();
      await testEnv.cleanup();
    }
  });

  it('1. allows anonymous read under deal-images/**', async () => {
    const anonStorage = testEnv.unauthenticatedContext().storage();
    await assertSucceeds(getBytes(ref(anonStorage, APPROVED_IMAGE_PATH)));
  });

  it('2. denies anonymous read outside deal-images/**', async () => {
    const anonStorage = testEnv.unauthenticatedContext().storage();
    await assertFails(getBytes(ref(anonStorage, PRIVATE_OBJECT_PATH)));
  });

  it('3. denies anonymous upload', async () => {
    const anonStorage = testEnv.unauthenticatedContext().storage();
    const bytes = new Uint8Array([1, 2, 3, 4]);
    await assertFails(uploadBytes(ref(anonStorage, 'deal-images/cd/new.webp'), bytes));
    await assertFails(uploadBytes(ref(anonStorage, 'other/new.webp'), bytes));
  });

  it('4. denies authenticated upload', async () => {
    const authStorage = testEnv.authenticatedContext('user-123').storage();
    const bytes = new Uint8Array([1, 2, 3, 4]);
    await assertFails(uploadBytes(ref(authStorage, 'deal-images/cd/auth-new.webp'), bytes));
  });

  it('5. denies authenticated update and delete', async () => {
    const authStorage = testEnv.authenticatedContext('user-123').storage();
    await assertFails(updateMetadata(ref(authStorage, APPROVED_IMAGE_PATH), { customMetadata: { role: 'tampered' } }));
    await assertFails(deleteObject(ref(authStorage, APPROVED_IMAGE_PATH)));
  });
});

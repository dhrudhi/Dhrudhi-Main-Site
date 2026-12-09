import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const PROJECT_ID = 'demo-dhrudhi-picks-rules';
const FIRESTORE_HOST = '127.0.0.1';
const FIRESTORE_PORT = 8080;

let testEnv: RulesTestEnvironment;

function makePublicDealPayload(status: 'PUBLISHED' | 'UNPUBLISHED' | 'EXPIRED', id: string) {
  return {
    schemaVersion: 1,
    publicationVersion: 1,
    publicationId: id,
    dealId: 1001,
    slug: `test-deal-${id}`,
    title: `Test Deal ${id}`,
    brand: 'TestBrand',
    marketplace: 'Amazon',
    category: 'Electronics',
    dealType: 'PRICE_DROP',
    currentPrice: 1499,
    mrpPrice: 2999,
    discountPercent: 50,
    effectivePrice: 1499,
    couponCode: null,
    offerText: null,
    bankOfferText: null,
    affiliateUrl: 'https://www.amazon.in/dp/B000000001?tag=dhrudhi-21',
    productUrl: 'https://www.amazon.in/dp/B000000001',
    imageUrl: 'https://storage.googleapis.com/demo-bucket/deal-images/ab/sample.webp',
    imageGallery: [{ url: 'https://storage.googleapis.com/demo-bucket/deal-images/ab/sample.webp', alt: 'Test' }],
    imageAlt: 'Test',
    imageStatus: 'AVAILABLE',
    sourceUpdatedAt: '2026-12-08T10:00:00.000Z',
    publishedAt: '2026-12-08T10:30:00.000Z',
    expiresAt: null,
    status,
    updatedAt: '2026-12-08T10:30:00.000Z',
    publicUrl: `https://dhrudhi.in/picks/deal?id=${id}`,
  };
}

describe('Firestore security rules (publishedDeals)', () => {
  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        host: FIRESTORE_HOST,
        port: FIRESTORE_PORT,
        rules,
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'publishedDeals', 'deal-pub-1'), makePublicDealPayload('PUBLISHED', 'deal-pub-1'));
      await setDoc(doc(db, 'publishedDeals', 'deal-unpub-1'), makePublicDealPayload('UNPUBLISHED', 'deal-unpub-1'));
      await setDoc(doc(db, 'publishedDeals', 'deal-exp-1'), makePublicDealPayload('EXPIRED', 'deal-exp-1'));
      await setDoc(doc(db, 'privateCollector', 'secret-1'), { token: 'internal-only' });
    });
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.clearFirestore();
      await testEnv.cleanup();
    }
  });

  it('1. allows anonymous read of a PUBLISHED deal', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    const snap = await assertSucceeds(getDoc(doc(anonDb, 'publishedDeals', 'deal-pub-1')));
    expect(snap.exists()).toBe(true);
    expect(snap.data()?.status).toBe('PUBLISHED');
  });

  it('1b. allows anonymous get of a nonexistent deal ID and returns exists() === false', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    const snap = await assertSucceeds(getDoc(doc(anonDb, 'publishedDeals', 'nonexistent-deal-id')));
    expect(snap.exists()).toBe(false);
  });

  it('2. denies anonymous read of an UNPUBLISHED deal', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anonDb, 'publishedDeals', 'deal-unpub-1')));
  });

  it('3. denies anonymous read of an EXPIRED-status deal', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anonDb, 'publishedDeals', 'deal-exp-1')));
  });

  it('4. allows query constrained to status == PUBLISHED', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    const q = query(
      collection(anonDb, 'publishedDeals'),
      where('status', '==', 'PUBLISHED'),
      orderBy('publishedAt', 'desc'),
      limit(10),
    );
    const snaps = await assertSucceeds(getDocs(q));
    expect(snaps.size).toBe(1);
    expect(snaps.docs[0].id).toBe('deal-pub-1');
  });

  it('5. denies query without the required status == PUBLISHED constraint', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    const q = query(collection(anonDb, 'publishedDeals'), limit(10));
    await assertFails(getDocs(q));
  });

  it('5b. denies list without a limit and denies limit 51; allows limit 50', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      getDocs(query(collection(anonDb, 'publishedDeals'), where('status', '==', 'PUBLISHED'))),
    );
    await assertFails(
      getDocs(
        query(
          collection(anonDb, 'publishedDeals'),
          where('status', '==', 'PUBLISHED'),
          limit(51),
        ),
      ),
    );
    const ok = await assertSucceeds(
      getDocs(
        query(
          collection(anonDb, 'publishedDeals'),
          where('status', '==', 'PUBLISHED'),
          orderBy('publishedAt', 'desc'),
          limit(50),
        ),
      ),
    );
    expect(ok.size).toBe(1);
  });

  it('5c. denies list of UNPUBLISHED or EXPIRED deals', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      getDocs(
        query(
          collection(anonDb, 'publishedDeals'),
          where('status', '==', 'UNPUBLISHED'),
          limit(10),
        ),
      ),
    );
    await assertFails(
      getDocs(
        query(
          collection(anonDb, 'publishedDeals'),
          where('status', '==', 'EXPIRED'),
          limit(10),
        ),
      ),
    );
  });

  it('6. denies anonymous create, update, and delete', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      setDoc(doc(anonDb, 'publishedDeals', 'deal-anon-new'), makePublicDealPayload('PUBLISHED', 'deal-anon-new')),
    );
    await assertFails(updateDoc(doc(anonDb, 'publishedDeals', 'deal-pub-1'), { title: 'Tampered' }));
    await assertFails(deleteDoc(doc(anonDb, 'publishedDeals', 'deal-pub-1')));
  });

  it('7. denies authenticated create, update, and delete', async () => {
    const authDb = testEnv.authenticatedContext('user-123').firestore();
    await assertFails(
      setDoc(doc(authDb, 'publishedDeals', 'deal-auth-new'), makePublicDealPayload('PUBLISHED', 'deal-auth-new')),
    );
    await assertFails(updateDoc(doc(authDb, 'publishedDeals', 'deal-pub-1'), { title: 'Tampered' }));
    await assertFails(deleteDoc(doc(authDb, 'publishedDeals', 'deal-pub-1')));
  });

  it('8. denies reads from unrelated collections', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anonDb, 'privateCollector', 'secret-1')));
    const authDb = testEnv.authenticatedContext('user-123').firestore();
    await assertFails(getDoc(doc(authDb, 'privateCollector', 'secret-1')));
  });
});

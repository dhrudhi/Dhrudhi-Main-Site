import { describe, expect, it } from 'vitest';
import type { RawPublicDealDocument } from '../dealTypes';
import { isValidDocumentId, validatePublicDealDocument } from '../dealValidation';

const NOW = new Date('2026-12-08T12:00:00.000Z');

function makeValidDoc(overrides: Partial<RawPublicDealDocument> = {}): RawPublicDealDocument {
  return {
    schemaVersion: 1,
    publicationVersion: 2,
    publicationId: 'pub-uuid-1234',
    dealId: 42,
    slug: 'sony-wh-1000xm5-42',
    title: 'Sony WH-1000XM5 Wireless Headphones',
    brand: 'Sony',
    marketplace: 'Amazon',
    category: 'Electronics',
    dealType: 'PRICE_DROP',
    currentPrice: 24990,
    mrpPrice: 34990,
    discountPercent: 29,
    effectivePrice: 23490,
    couponCode: 'AUDIO1500',
    offerText: 'Extra ₹1,500 off with coupon',
    bankOfferText: '10% instant discount on HDFC cards',
    affiliateUrl: 'https://www.amazon.in/dp/B09XS7JWHH?tag=dhrudhi-21',
    productUrl: 'https://www.amazon.in/dp/B09XS7JWHH',
    imageUrl: 'https://storage.googleapis.com/demo-bucket/deal-images/ab/sony.webp',
    imageGallery: [
      {
        url: 'https://storage.googleapis.com/demo-bucket/deal-images/ab/sony.webp',
        alt: 'Sony WH-1000XM5',
      },
    ],
    imageAlt: 'Sony WH-1000XM5',
    imageStatus: 'AVAILABLE',
    sourceUpdatedAt: '2026-12-08T10:00:00.000Z',
    publishedAt: '2026-12-08T10:30:00.000Z',
    expiresAt: null,
    status: 'PUBLISHED',
    updatedAt: '2026-12-08T10:30:00.000Z',
    publicUrl: 'https://dhrudhi.in/picks/deal?id=pub-uuid-1234',
    ...overrides,
  };
}

describe('isValidDocumentId', () => {
  it('accepts valid Firestore publication UUIDs and alphanumeric IDs', () => {
    expect(isValidDocumentId('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isValidDocumentId('deal_123-abc')).toBe(true);
  });

  it('rejects empty, traversal, slash, whitespace, and oversized IDs', () => {
    expect(isValidDocumentId('')).toBe(false);
    expect(isValidDocumentId('   ')).toBe(false);
    expect(isValidDocumentId('../secret')).toBe(false);
    expect(isValidDocumentId('a/b')).toBe(false);
    expect(isValidDocumentId('id with spaces')).toBe(false);
    expect(isValidDocumentId('a'.repeat(129))).toBe(false);
  });
});

describe('validatePublicDealDocument', () => {
  it('validates a complete published deal and preserves doc.id as id', () => {
    const docId = 'doc-uuid-999';
    const result = validatePublicDealDocument(docId, makeValidDoc(), { now: NOW });

    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.deal.id).toBe(docId);
    expect(result.deal.title).toBe('Sony WH-1000XM5 Wireless Headphones');
    expect(result.deal.affiliateUrl).toBe('https://www.amazon.in/dp/B09XS7JWHH?tag=dhrudhi-21');
    expect(result.deal.hasVerifiedAffiliateUrl).toBe(true);
    expect(result.deal.hasPermittedImage).toBe(true);
    expect(result.deal.imageStatus).toBe('AVAILABLE');
    expect(result.deal.expiresAt).toBeNull();
  });

  it('rejects missing or malformed required fields', () => {
    expect(validatePublicDealDocument('id-1', null, { now: NOW })).toMatchObject({
      valid: false,
      reason: 'malformed',
    });
    expect(validatePublicDealDocument('id-1', makeValidDoc({ title: '   ' }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'malformed',
    });
    expect(validatePublicDealDocument('id-1', makeValidDoc({ publishedAt: 'not-a-date' }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'malformed',
    });
    expect(validatePublicDealDocument('id-1', makeValidDoc({ dealId: undefined }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'malformed',
    });
    expect(validatePublicDealDocument('id-1', makeValidDoc({ schemaVersion: 2 }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'unsupported_schema',
    });
  });

  it('rejects unpublished documents', () => {
    expect(validatePublicDealDocument('id-1', makeValidDoc({ status: 'UNPUBLISHED' }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'unpublished',
    });
    expect(validatePublicDealDocument('id-1', makeValidDoc({ status: 'DRAFT' }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'unpublished',
    });
  });

  it('rejects expired deals by status or expiresAt timestamp', () => {
    expect(validatePublicDealDocument('id-1', makeValidDoc({ status: 'EXPIRED' }), { now: NOW })).toMatchObject({
      valid: false,
      reason: 'expired',
    });
    expect(
      validatePublicDealDocument('id-1', makeValidDoc({ expiresAt: '2026-12-08T11:59:59.000Z' }), { now: NOW }),
    ).toMatchObject({
      valid: false,
      reason: 'expired',
    });
    expect(
      validatePublicDealDocument('id-1', makeValidDoc({ expiresAt: 'invalid-date' }), { now: NOW }),
    ).toMatchObject({
      valid: false,
      reason: 'expired',
    });
    expect(
      validatePublicDealDocument('id-1', makeValidDoc({ expiresAt: '2026-12-08T13:00:00.000Z' }), { now: NOW }),
    ).toMatchObject({
      valid: true,
    });
  });

  it('never substitutes productUrl when affiliateUrl is null or unsafe', () => {
    const nullAff = validatePublicDealDocument(
      'id-1',
      makeValidDoc({ affiliateUrl: null, productUrl: 'https://www.amazon.in/dp/B09XS7JWHH' }),
      { now: NOW },
    );
    expect(nullAff.valid).toBe(true);
    if (nullAff.valid) {
      expect(nullAff.deal.affiliateUrl).toBeNull();
      expect(nullAff.deal.hasVerifiedAffiliateUrl).toBe(false);
      expect(nullAff.deal.productUrl).toBe('https://www.amazon.in/dp/B09XS7JWHH');
    }

    const unsafeAff = validatePublicDealDocument(
      'id-2',
      makeValidDoc({ affiliateUrl: 'javascript:alert(1)' }),
      { now: NOW },
    );
    expect(unsafeAff.valid).toBe(true);
    if (unsafeAff.valid) {
      expect(unsafeAff.deal.affiliateUrl).toBeNull();
      expect(unsafeAff.deal.hasVerifiedAffiliateUrl).toBe(false);
    }
  });

  it('marks deals without permitted or safe images as MISSING', () => {
    const missingImg = validatePublicDealDocument(
      'id-1',
      makeValidDoc({
        imageUrl: null,
        imageGallery: [],
        imageAlt: null,
        imageStatus: 'MISSING',
      }),
      { now: NOW },
    );
    expect(missingImg.valid).toBe(true);
    if (missingImg.valid) {
      expect(missingImg.deal.hasPermittedImage).toBe(false);
      expect(missingImg.deal.imageUrl).toBeNull();
      expect(missingImg.deal.imageGallery).toEqual([]);
      expect(missingImg.deal.imageStatus).toBe('MISSING');
    }

    const unsafeImg = validatePublicDealDocument(
      'id-2',
      makeValidDoc({
        imageUrl: 'data:image/png;base64,abc',
        imageGallery: [{ url: 'javascript:void(0)', alt: 'bad' }],
        imageStatus: 'AVAILABLE',
      }),
      { now: NOW },
    );
    expect(unsafeImg.valid).toBe(true);
    if (unsafeImg.valid) {
      expect(unsafeImg.deal.hasPermittedImage).toBe(false);
      expect(unsafeImg.deal.imageUrl).toBeNull();
      expect(unsafeImg.deal.imageStatus).toBe('MISSING');
    }
  });
});

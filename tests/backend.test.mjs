import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

// Ensure safe mock/test env before importing handlers
process.env.NODE_ENV = 'test';
process.env.VERCEL_ENV = 'development';
process.env.RAZORPAY_KEY_ID = 'rzp_test_mock_key';
process.env.RAZORPAY_KEY_SECRET = 'test_razorpay_secret_value_12345';
process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret_value_12345';
process.env.PREVIEW_TOKEN_SECRET = 'test_preview_token_secret_at_least_32_chars_long';
process.env.ALLOWED_ORIGINS = 'https://kreativestudio.vercel.app';

import { assertEnv, getEnv } from '../api/_lib/env.js';
import { getCatalogTemplate, TEMPLATE_CATALOG } from '../api/_lib/catalog.js';
import {
  assertRequestGuards,
  createSignedToken,
  getClientIp,
  hmacSha256Hex,
  isValidCustomerName,
  isValidNormalizedPhone,
  normalizePhoneNumber,
  parseJsonBody,
  verifySignedToken,
} from '../api/_lib/security.js';
import {
  __resetRateLimitForTests,
  applyRateLimitHeaders,
  enforceRateLimit,
} from '../api/_lib/rateLimit.js';
import {
  __resetMemoryStoreForTests,
  createOrderRecord,
  getOrderByRazorpayOrderId,
} from '../api/_lib/supabase.js';
import { fulfillPaidOrder, verifyRazorpayCheckoutSignature } from '../api/_lib/payment.js';
import healthHandler from '../api/health.js';
import previewTokenHandler from '../api/preview-token.js';
import previewHandler from '../api/preview.js';
import razorpayWebhookHandler from '../api/payment/webhook.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    },
    end() {
      return this;
    },
  };
  return res;
}

test('catalog contains all 19 templates (2 at Rs. 1,999 and 17 at Rs. 599) and ignores arbitrary IDs', () => {
  assert.equal(Object.keys(TEMPLATE_CATALOG).length, 19);
  assert.equal(getCatalogTemplate('padharo-mhare-des').amountPaise, 199900);
  assert.equal(getCatalogTemplate('ayodhya-shubh-vivah').amountPaise, 199900);
  const t = getCatalogTemplate('wine-blush-book');
  assert.equal(t.amountPaise, 59900);
  assert.equal(getCatalogTemplate('../etc/passwd'), null);
  assert.equal(getCatalogTemplate('unknown-template'), null);
  assert.equal(getEnv().ADMIN_WA_PHONE, '');
});

test('assertEnv fails closed in production when secrets are missing or weak', () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevSecret = process.env.PREVIEW_TOKEN_SECRET;
  try {
    process.env.NODE_ENV = 'production';
    process.env.PREVIEW_TOKEN_SECRET = 'short';
    assert.throws(() => assertEnv(['PREVIEW_TOKEN_SECRET']), /at least 32 characters/);

    process.env.PREVIEW_TOKEN_SECRET = 'a'.repeat(32);
    assert.doesNotThrow(() => assertEnv(['PREVIEW_TOKEN_SECRET', 'RAZORPAY_KEY_SECRET']));
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    process.env.PREVIEW_TOKEN_SECRET = prevSecret;
  }
});

test('signed preview tokens reject tampering and expiration', () => {
  const secret = process.env.PREVIEW_TOKEN_SECRET;
  const token = createSignedToken({ id: 'wine-blush-book' }, secret, 60);
  const verified = verifySignedToken(token, secret);
  assert.equal(verified?.id, 'wine-blush-book');

  const [, sig] = token.split('.');
  const tampered = `${Buffer.from(JSON.stringify({ id: 'rajasthani-palace', exp: verified.exp })).toString('base64url')}.${sig}`;
  assert.equal(verifySignedToken(tampered, secret), null);

  const expired = createSignedToken({ id: 'wine-blush-book' }, secret, -10);
  assert.equal(verifySignedToken(expired, secret), null);
});

test('preview-token and preview endpoints enforce CORS, token validity, and frame-ancestors', async () => {
  __resetRateLimitForTests();
  const blockedRes = createMockRes();
  await previewTokenHandler(
    { method: 'GET', url: '/api/preview-token?id=wine-blush-book', headers: { origin: 'https://evil.example.com' }, query: { id: 'wine-blush-book' } },
    blockedRes
  );
  assert.equal(blockedRes.statusCode, 403);

  const okRes = createMockRes();
  await previewTokenHandler(
    { method: 'GET', url: '/api/preview-token?id=wine-blush-book', headers: { origin: 'https://kreativestudio.vercel.app' }, query: { id: 'wine-blush-book' } },
    okRes
  );
  assert.equal(okRes.statusCode, 200);
  assert.ok(okRes.body.token);

  const previewRes = createMockRes();
  await previewHandler(
    { method: 'GET', url: '/api/preview', headers: {}, query: { id: 'wine-blush-book', t: okRes.body.token } },
    previewRes
  );
  assert.equal(previewRes.statusCode, 200);
  assert.match(previewRes.headers['content-security-policy'], /frame-ancestors 'self'/);
  assert.match(String(previewRes.body), /This is a demo preview/);

  const badPreviewRes = createMockRes();
  await previewHandler(
    { method: 'GET', url: '/api/preview', headers: {}, query: { id: 'rajasthani-palace', t: okRes.body.token } },
    badPreviewRes
  );
  assert.equal(badPreviewRes.statusCode, 401);

  const newTokRes = createMockRes();
  await previewTokenHandler(
    { method: 'GET', url: '/api/preview-token?id=padharo-mhare-des', headers: { origin: 'https://kreativestudio.vercel.app' }, query: { id: 'padharo-mhare-des' } },
    newTokRes
  );
  assert.equal(newTokRes.statusCode, 200);
  const newPreviewRes = createMockRes();
  await previewHandler(
    { method: 'GET', url: '/api/preview', headers: {}, query: { id: 'padharo-mhare-des', t: newTokRes.body.token } },
    newPreviewRes
  );
  assert.equal(newPreviewRes.statusCode, 200);
  assert.match(String(newPreviewRes.body), /__ksw/);
  assert.match(String(newPreviewRes.body), /__kst/);
  assert.match(String(newPreviewRes.body), /Nikhil &amp; Manvi/);
});

test('Razorpay signature verification and idempotent manual-WhatsApp fulfillment', async () => {
  __resetMemoryStoreForTests();
  const orderId = 'order_test_001';
  const paymentId = 'pay_test_001';
  const validSig = hmacSha256Hex(process.env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`);

  assert.equal(verifyRazorpayCheckoutSignature({ orderId, paymentId, signature: validSig }), true);
  assert.equal(verifyRazorpayCheckoutSignature({ orderId, paymentId, signature: 'wrong_sig' }), false);

  await createOrderRecord({
    razorpay_order_id: orderId,
    template_id: 'wine-blush-book',
    template_title: 'Wine & Blush',
    amount_paise: 59900,
    currency: 'INR',
    customer_name: 'Priya & Aarav',
    customer_phone: '919876543210',
    wedding_date: '2026-12-12',
  });

  // 1. Client verify marks order paid & sets manual WhatsApp handoff
  const first = await fulfillPaidOrder({
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    verified_via: 'client_verify',
  });
  assert.equal(first.alreadyPaid, false);
  assert.equal(first.manualWhatsApp, true);

  // 2. Subsequent webhook for same order is idempotent
  const payloadBuf = Buffer.from(
    JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: paymentId, order_id: orderId, amount: 59900 } } },
    })
  );
  const webhookSig = hmacSha256Hex(process.env.RAZORPAY_WEBHOOK_SECRET, payloadBuf);
  const whRes = createMockRes();
  await razorpayWebhookHandler(
    { method: 'POST', headers: { 'x-razorpay-signature': webhookSig }, body: payloadBuf },
    whRes
  );
  assert.equal(whRes.statusCode, 200);
  assert.equal(whRes.body.fulfilled, false);
  assert.equal(whRes.body.manualWhatsApp, true);

  const saved = await getOrderByRazorpayOrderId(orderId);
  assert.equal(saved.status, 'paid');
  assert.equal(saved.wa_status, 'manual');
});

test('Razorpay webhook rejects invalid signature and amount tampering', async () => {
  __resetMemoryStoreForTests();
  await createOrderRecord({
    razorpay_order_id: 'order_amt_check',
    template_id: 'peacock-royale',
    template_title: 'Peacock Royale',
    amount_paise: 59900,
    currency: 'INR',
    customer_name: 'Diya',
    customer_phone: '919876543210',
  });

  const payloadBuf = Buffer.from(
    JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_x', order_id: 'order_amt_check', amount: 100 } } },
    })
  );

  const badSigRes = createMockRes();
  await razorpayWebhookHandler(
    { method: 'POST', headers: { 'x-razorpay-signature': 'fake' }, body: payloadBuf },
    badSigRes
  );
  assert.equal(badSigRes.statusCode, 401);

  const validSig = hmacSha256Hex(process.env.RAZORPAY_WEBHOOK_SECRET, payloadBuf);
  const amtMismatchRes = createMockRes();
  await razorpayWebhookHandler(
    { method: 'POST', headers: { 'x-razorpay-signature': validSig }, body: payloadBuf },
    amtMismatchRes
  );
  assert.equal(amtMismatchRes.statusCode, 400);
});

test('distributed rate limiter enforces caps, Retry-After headers, and Supabase RPC path', async () => {
  __resetRateLimitForTests();

  const r1 = await enforceRateLimit('test:ip:1.1.1.1', { max: 2, windowMs: 60_000 });
  const r2 = await enforceRateLimit('test:ip:1.1.1.1', { max: 2, windowMs: 60_000 });
  const r3 = await enforceRateLimit('test:ip:1.1.1.1', { max: 2, windowMs: 60_000 });

  assert.equal(r1.allowed, true);
  assert.equal(r1.remaining, 1);
  assert.equal(r2.allowed, true);
  assert.equal(r2.remaining, 0);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSeconds >= 1);

  const res = createMockRes();
  applyRateLimitHeaders(res, r3);
  assert.equal(res.headers['x-ratelimit-limit'], '2');
  assert.equal(res.headers['x-ratelimit-remaining'], '0');
  assert.ok(Number(res.headers['retry-after']) >= 1);

  // Test Supabase distributed RPC path with mocked fetch
  const prevUrl = process.env.SUPABASE_URL;
  const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    process.env.SUPABASE_URL = 'https://example.supabase.co/rest/v1/';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_mock_key_12345';
    assert.equal(getEnv().SUPABASE_URL, 'https://example.supabase.co');

    const mockFetch = async () => ({
      ok: true,
      text: async () => JSON.stringify([{ allowed: false, remaining: 0, retry_after_seconds: 42 }]),
    });
    const rpcRes = await enforceRateLimit('rpc:bucket:9.9.9.9', { max: 5, windowMs: 60_000 }, mockFetch);
    assert.equal(rpcRes.source, 'supabase');
    assert.equal(rpcRes.allowed, false);
    assert.equal(rpcRes.retryAfterSeconds, 42);
  } finally {
    process.env.SUPABASE_URL = prevUrl;
    process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
  }
});

test('anti-spoof getClientIp, payload limits (413/414/415), and name/phone validation', async () => {
  assert.equal(normalizePhoneNumber('+91 98765-43210'), '919876543210');
  assert.equal(isValidNormalizedPhone('919876543210'), true);
  assert.equal(isValidNormalizedPhone('919999999999'), false);
  assert.equal(isValidNormalizedPhone('915123456789'), false);
  assert.equal(isValidCustomerName('Priya Sharma'), true);
  assert.equal(isValidCustomerName('Aarav & Diya'), true);
  assert.equal(isValidCustomerName('12345'), false);
  assert.equal(isValidCustomerName('!@#'), false);

  const ip = getClientIp({
    headers: {
      'x-forwarded-for': '8.8.8.8',
      'x-vercel-forwarded-for': '203.0.113.9, 10.0.0.1',
    },
  });
  assert.equal(ip, '203.0.113.9');

  const prevOrigins = process.env.ALLOWED_ORIGINS;
  const prevProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  try {
    process.env.ALLOWED_ORIGINS = 'https://invites.kreativstudio.in/';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'kreative-studio.vercel.app';
    const envCfg = getEnv();
    assert.ok(envCfg.ALLOWED_ORIGINS.includes('https://invites.kreativstudio.in'));
    assert.ok(envCfg.ALLOWED_ORIGINS.includes('https://kreative-studio.vercel.app'));
  } finally {
    process.env.ALLOWED_ORIGINS = prevOrigins;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = prevProdUrl;
  }

  assert.throws(
    () => assertRequestGuards({ url: '/api/' + 'a'.repeat(1100), headers: {} }),
    (e) => e.status === 414
  );

  await assert.rejects(
    () => parseJsonBody({ url: '/api/test', headers: { 'content-type': 'text/plain' }, body: '{}' }),
    (e) => e.status === 415
  );

  await assert.rejects(
    () =>
      parseJsonBody(
        { url: '/api/test', headers: { 'content-type': 'application/json' }, body: Buffer.alloc(20000, 'a') },
        16384
      ),
    (e) => e.status === 413
  );
});

test('health endpoint returns readiness booleans without exposing secrets', async () => {
  __resetRateLimitForTests();
  const res = createMockRes();
  await healthHandler({ method: 'GET', url: '/api/health', headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.configured.manualWhatsAppHandoff, true);
  const serialized = JSON.stringify(res.body);
  assert.equal(serialized.includes(process.env.RAZORPAY_KEY_SECRET), false);
  assert.equal(serialized.includes(process.env.PREVIEW_TOKEN_SECRET), false);
});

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
process.env.META_WA_MOCK_MODE = 'true';
process.env.META_WA_WEBHOOK_VERIFY_TOKEN = 'ks_verify_token_test';
process.env.META_APP_SECRET = 'test_meta_app_secret_12345';
process.env.ALLOWED_ORIGINS = 'https://kreativestudio.vercel.app';

import { assertEnv, getEnv } from '../api/_lib/env.js';
import { getCatalogTemplate, TEMPLATE_CATALOG } from '../api/_lib/catalog.js';
import {
  createSignedToken,
  hmacSha256Hex,
  normalizePhoneNumber,
  verifySignedToken,
} from '../api/_lib/security.js';
import {
  __resetMemoryStoreForTests,
  createOrderRecord,
  getOrderByRazorpayOrderId,
} from '../api/_lib/supabase.js';
import { fulfillPaidOrder, verifyRazorpayCheckoutSignature } from '../api/_lib/payment.js';
import {
  buildAdminOrderAlertPayload,
  buildOrderConfirmationPayload,
  sendAdminOrderAlertWhatsApp,
  sendOrderConfirmationWhatsApp,
} from '../api/_lib/whatsapp.js';
import healthHandler from '../api/health.js';
import previewTokenHandler from '../api/preview-token.js';
import previewHandler from '../api/preview.js';
import razorpayWebhookHandler from '../api/payment/webhook.js';
import whatsappWebhookHandler from '../api/whatsapp/webhook.js';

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

test('catalog contains all 17 templates and ignores arbitrary IDs', () => {
  assert.equal(Object.keys(TEMPLATE_CATALOG).length, 17);
  const t = getCatalogTemplate('wine-blush-book');
  assert.equal(t.amountPaise, 59900);
  assert.equal(getCatalogTemplate('../etc/passwd'), null);
  assert.equal(getCatalogTemplate('unknown-template'), null);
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

test('preview-token and preview endpoints enforce CORS, token validity, and frame-ancestors', () => {
  const blockedRes = createMockRes();
  previewTokenHandler(
    { method: 'GET', headers: { origin: 'https://evil.example.com' }, query: { id: 'wine-blush-book' } },
    blockedRes
  );
  assert.equal(blockedRes.statusCode, 403);

  const okRes = createMockRes();
  previewTokenHandler(
    { method: 'GET', headers: { origin: 'https://kreativestudio.vercel.app' }, query: { id: 'wine-blush-book' } },
    okRes
  );
  assert.equal(okRes.statusCode, 200);
  assert.ok(okRes.body.token);

  const previewRes = createMockRes();
  previewHandler(
    { method: 'GET', headers: {}, query: { id: 'wine-blush-book', t: okRes.body.token } },
    previewRes
  );
  assert.equal(previewRes.statusCode, 200);
  assert.match(previewRes.headers['content-security-policy'], /frame-ancestors 'self'/);
  assert.match(String(previewRes.body), /This is a demo preview/);

  const badPreviewRes = createMockRes();
  previewHandler(
    { method: 'GET', headers: {}, query: { id: 'rajasthani-palace', t: okRes.body.token } },
    badPreviewRes
  );
  assert.equal(badPreviewRes.statusCode, 401);
});

test('Razorpay signature verification and idempotent order fulfillment (verify + webhook race)', async () => {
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

  // 1. Client verify marks order paid & triggers both Customer + Studio Admin WhatsApp
  const first = await fulfillPaidOrder({
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    verified_via: 'client_verify',
  });
  assert.equal(first.alreadyPaid, false);
  assert.equal(first.whatsappSent, true);
  assert.equal(first.adminWhatsappSent, true);

  // 2. Subsequent webhook for same order is idempotent & does NOT send duplicate WhatsApp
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

  const saved = await getOrderByRazorpayOrderId(orderId);
  assert.equal(saved.status, 'paid');
  assert.equal(saved.wa_status, 'simulated');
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

test('WhatsApp normalization, Meta template payload, and webhook verification', async () => {
  assert.equal(normalizePhoneNumber('+91 98765-43210'), '919876543210');
  assert.equal(normalizePhoneNumber('09876543210'), '919876543210');

  const tplPayload = buildOrderConfirmationPayload({
    toPhone: '9876543210',
    customerName: 'Rohan & Meera',
    templateTitle: 'Mughal Emerald',
    orderId: 'order_123',
    weddingDate: '2026-12-20',
    templateName: 'kreativestudio_order_confirmed',
    languageCode: 'en',
  });
  assert.equal(tplPayload.type, 'template');
  assert.equal(tplPayload.to, '919876543210');
  assert.equal(tplPayload.template.components[0].parameters.length, 4);

  const mockSend = await sendOrderConfirmationWhatsApp({
    toPhone: '9876543210',
    customerName: 'Rohan',
    templateTitle: 'Mughal Emerald',
    orderId: 'order_123',
  });
  assert.equal(mockSend.success, true);
  assert.equal(mockSend.simulated, true);

  const adminPayload = buildAdminOrderAlertPayload({
    toPhone: '919876543210',
    orderId: 'order_123',
    paymentId: 'pay_456',
    templateTitle: 'Mughal Emerald',
    amountLabel: 'Rs. 599',
    customerName: 'Rohan & Meera',
    customerPhone: '9876543210',
    weddingDate: '2026-12-20',
    templateName: 'kreativestudio_new_order_alert',
    languageCode: 'en',
  });
  assert.equal(adminPayload.type, 'template');
  assert.equal(adminPayload.template.components[0].parameters.length, 6);

  const mockAdminSend = await sendAdminOrderAlertWhatsApp({
    orderId: 'order_123',
    paymentId: 'pay_456',
    templateTitle: 'Mughal Emerald',
    amountPaise: 59900,
    customerName: 'Rohan',
    customerPhone: '9876543210',
    weddingDate: '2026-12-20',
  });
  assert.equal(mockAdminSend.success, true);
  assert.equal(mockAdminSend.simulated, true);

  // Verify SUPABASE_URL normalization strips accidental /rest/v1/ suffix
  const prevSupaUrl = process.env.SUPABASE_URL;
  process.env.SUPABASE_URL = 'https://example.supabase.co/rest/v1/';
  assert.equal(getEnv().SUPABASE_URL, 'https://example.supabase.co');
  process.env.SUPABASE_URL = prevSupaUrl;

  // Meta GET challenge
  const getRes = createMockRes();
  await whatsappWebhookHandler(
    {
      method: 'GET',
      query: { 'hub.mode': 'subscribe', 'hub.verify_token': 'ks_verify_token_test', 'hub.challenge': '9999' },
    },
    getRes
  );
  assert.equal(getRes.statusCode, 200);
  assert.equal(getRes.body, '9999');

  // Meta POST signature check
  const waBody = Buffer.from(JSON.stringify({ entry: [] }));
  const waSig = `sha256=${crypto.createHmac('sha256', process.env.META_APP_SECRET).update(waBody).digest('hex')}`;
  const postRes = createMockRes();
  await whatsappWebhookHandler(
    { method: 'POST', headers: { 'x-hub-signature-256': waSig }, body: waBody },
    postRes
  );
  assert.equal(postRes.statusCode, 200);
});

test('health endpoint returns readiness booleans without exposing secrets', () => {
  const res = createMockRes();
  healthHandler({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, 'ok');
  const serialized = JSON.stringify(res.body);
  assert.equal(serialized.includes(process.env.RAZORPAY_KEY_SECRET), false);
  assert.equal(serialized.includes(process.env.PREVIEW_TOKEN_SECRET), false);
});

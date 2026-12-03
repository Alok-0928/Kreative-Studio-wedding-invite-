import { assertEnv, getEnv } from '../_lib/env.js';
import { getCatalogTemplate } from '../_lib/catalog.js';
import { createRazorpayOrder } from '../_lib/payment.js';
import { applyRateLimitHeaders, enforceRateLimit } from '../_lib/rateLimit.js';
import {
  applyCorsHeaders,
  getClientIp,
  isValidCustomerName,
  isValidNormalizedPhone,
  normalizePhoneNumber,
  parseJsonBody,
  sanitizeText,
} from '../_lib/security.js';
import { createOrderRecord } from '../_lib/supabase.js';

export default async function handler(req, res) {
  if (!applyCorsHeaders(req, res, { allowMethods: 'POST,OPTIONS' })) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = getClientIp(req);
  const ipLimit = await enforceRateLimit(`create-order:ip:${ip}`, {
    max: 15,
    windowMs: 15 * 60 * 1000,
  });
  applyRateLimitHeaders(res, ipLimit);
  if (!ipLimit.allowed) {
    return res.status(429).json({ error: 'Too many order requests. Please wait a few minutes.' });
  }

  try {
    const env = getEnv();
    if (env.IS_PRODUCTION) {
      assertEnv(['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
    }

    const body = await parseJsonBody(req, 16 * 1024);
    const template = getCatalogTemplate(body?.templateId);
    if (!template) {
      return res.status(400).json({ error: 'Invalid or unknown template selected.' });
    }

    const customerName = sanitizeText(body?.customerName, 80);
    if (!isValidCustomerName(customerName)) {
      return res.status(400).json({ error: 'Please enter a valid full name (letters only, min 2 characters).' });
    }

    const customerPhone = normalizePhoneNumber(String(body?.customerPhone || ''));
    if (!isValidNormalizedPhone(customerPhone)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit WhatsApp mobile number.' });
    }

    // Secondary per-phone bucket prevents proxy-rotating bots from spamming one phone number
    const phoneLimit = await enforceRateLimit(`create-order:phone:${customerPhone}`, {
      max: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!phoneLimit.allowed) {
      applyRateLimitHeaders(res, phoneLimit);
      return res.status(429).json({ error: 'Too many attempts for this phone number. Please wait before retrying.' });
    }

    const weddingDate = sanitizeText(body?.weddingDate, 32);
    const receipt = `ks_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    // Price is strictly derived from server-side catalog (template.amountPaise)
    const rzpOrder = await createRazorpayOrder({
      amountPaise: template.amountPaise,
      currency: template.currency,
      receipt,
      notes: {
        template_id: template.id,
        template_title: template.title,
        customer_name: customerName,
        customer_phone: customerPhone,
      },
    });

    await createOrderRecord({
      razorpay_order_id: rzpOrder.id,
      template_id: template.id,
      template_title: template.title,
      amount_paise: template.amountPaise,
      currency: template.currency,
      customer_name: customerName,
      customer_phone: customerPhone,
      wedding_date: weddingDate || null,
    });

    return res.status(200).json({
      success: true,
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: env.RAZORPAY_KEY_ID,
      templateTitle: template.title,
    });
  } catch (err) {
    if (err?.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[create-order error]:', err?.message || err);
    return res.status(500).json({ error: 'Unable to initiate payment order right now.' });
  }
}

import { assertEnv, getEnv } from '../_lib/env.js';
import {
  fulfillPaidOrder,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayPaymentAmountAndStatus,
} from '../_lib/payment.js';
import { applyRateLimitHeaders, enforceRateLimit } from '../_lib/rateLimit.js';
import {
  applyCorsHeaders,
  getClientIp,
  parseJsonBody,
  sanitizeText,
} from '../_lib/security.js';
import { getOrderByRazorpayOrderId } from '../_lib/supabase.js';

export default async function handler(req, res) {
  if (!applyCorsHeaders(req, res, { allowMethods: 'POST,OPTIONS' })) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = getClientIp(req);
  try {
    const env = getEnv();
    if (env.IS_PRODUCTION) {
      assertEnv(['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
    }

    const body = await parseJsonBody(req, 16 * 1024);
    const orderId = sanitizeText(body?.razorpay_order_id, 80);
    const paymentId = sanitizeText(body?.razorpay_payment_id, 80);
    const signature = sanitizeText(body?.razorpay_signature, 200);

    if (!orderId || !paymentId) {
      return res.status(400).json({ error: 'Missing razorpay_order_id or razorpay_payment_id.' });
    }

    const sigValid = verifyRazorpayCheckoutSignature({ orderId, paymentId, signature });
    if (!sigValid) {
      return res.status(400).json({ error: 'Invalid payment signature.' });
    }

    const [limit, existingOrder] = await Promise.all([
      enforceRateLimit(`verify:${ip}`, { max: 20, windowMs: 15 * 60 * 1000 }),
      getOrderByRazorpayOrderId(orderId),
    ]);
    applyRateLimitHeaders(res, limit);
    if (!limit.allowed) {
      return res.status(429).json({ error: 'Too many verification attempts. Please wait.' });
    }
    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const paymentConfirmed = await verifyRazorpayPaymentAmountAndStatus({
      paymentId,
      expectedOrderId: orderId,
      expectedAmountPaise: existingOrder.amount_paise,
    });
    if (!paymentConfirmed) {
      return res.status(400).json({ error: 'Payment status or amount mismatch.' });
    }

    const result = await fulfillPaidOrder({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      verified_via: 'client_verify',
    });

    return res.status(200).json({
      success: true,
      orderId,
      paymentId,
      templateId: result.order?.template_id || existingOrder.template_id,
      templateTitle: result.order?.template_title || existingOrder.template_title,
      alreadyProcessed: result.alreadyPaid,
      manualWhatsApp: true,
    });
  } catch (err) {
    if (err?.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[payment-verify error]:', err?.message || err);
    return res.status(500).json({ error: 'Payment verification failed.' });
  }
}

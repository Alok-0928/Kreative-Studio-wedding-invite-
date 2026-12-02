import { assertEnv, getEnv } from '../_lib/env.js';
import { fulfillPaidOrder } from '../_lib/payment.js';
import { hmacSha256Hex, readRawBody, timingSafeEqualStr } from '../_lib/security.js';
import { getOrderByRazorpayOrderId } from '../_lib/supabase.js';

// Keep raw body intact for Razorpay HMAC webhook signature verification
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const env = getEnv();
    if (env.IS_PRODUCTION) {
      assertEnv(['RAZORPAY_WEBHOOK_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
    }
    if (!env.RAZORPAY_WEBHOOK_SECRET) {
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }

    const rawBody = await readRawBody(req);
    const sigHeader = req.headers?.['x-razorpay-signature'];
    const signature = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;
    if (!signature) {
      return res.status(400).json({ error: 'Missing X-Razorpay-Signature header' });
    }

    const expectedSig = hmacSha256Hex(env.RAZORPAY_WEBHOOK_SECRET, rawBody);
    if (!timingSafeEqualStr(signature, expectedSig)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    const eventType = event?.event;

    if (eventType !== 'payment.captured' && eventType !== 'order.paid') {
      return res.status(200).json({ received: true, ignored: eventType || 'unknown' });
    }

    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;
    const orderId = paymentEntity?.order_id || orderEntity?.id;
    const paymentId = paymentEntity?.id;
    const paidAmount = Number(paymentEntity?.amount ?? orderEntity?.amount_paid ?? 0);

    if (!orderId || !paymentId) {
      return res.status(200).json({ received: true, ignored: 'missing_ids' });
    }

    const existing = await getOrderByRazorpayOrderId(orderId);
    if (!existing) {
      return res.status(200).json({ received: true, ignored: 'order_not_found' });
    }
    if (paidAmount !== Number(existing.amount_paise)) {
      console.error(`[razorpay webhook] Amount mismatch for ${orderId}: expected ${existing.amount_paise}, got ${paidAmount}`);
      return res.status(400).json({ error: 'Amount mismatch' });
    }

    const result = await fulfillPaidOrder({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      verified_via: 'webhook',
    });

    return res.status(200).json({
      received: true,
      fulfilled: !result.alreadyPaid,
      manualWhatsApp: true,
    });
  } catch (err) {
    if (err?.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[razorpay-webhook error]:', err?.message || err);
    return res.status(500).json({ error: 'Webhook processing error' });
  }
}

import { getEnv } from './env.js';
import { hmacSha256Hex, timingSafeEqualStr } from './security.js';
import {
  getOrderByRazorpayOrderId,
  markOrderPaidOnce,
  updateOrderWhatsAppStatus,
} from './supabase.js';
import {
  sendAdminOrderAlertWhatsApp,
  sendOrderConfirmationWhatsApp,
} from './whatsapp.js';

export function razorpayBasicAuthHeader(keyId, keySecret) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
}

/**
 * Creates a Razorpay order via REST API (or dev mock order in non-production when keys are absent).
 */
export async function createRazorpayOrder(
  { amountPaise, currency, receipt, notes },
  fetchImpl = fetch
) {
  const env = getEnv();
  const hasCreds = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);

  if (!hasCreds) {
    if (env.IS_PRODUCTION) {
      throw new Error('Razorpay credentials are not configured for production');
    }
    return {
      id: `order_dev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      amount: amountPaise,
      currency,
      isSandboxMock: true,
    };
  }

  const res = await fetchImpl('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: razorpayBasicAuthHeader(env.RAZORPAY_KEY_ID, env.RAZORPAY_KEY_SECRET),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency,
      receipt,
      notes,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.id) {
    const msg = data?.error?.description || `Razorpay order API HTTP ${res.status}`;
    throw new Error(msg);
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency,
    isSandboxMock: false,
  };
}

/**
 * Verifies Razorpay checkout HMAC-SHA256 signature.
 */
export function verifyRazorpayCheckoutSignature({ orderId, paymentId, signature }) {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_SECRET) {
    return !env.IS_PRODUCTION && process.env.ALLOW_DEV_MOCK_PAYMENT === 'true';
  }
  if (!orderId || !paymentId || !signature) return false;
  const expected = hmacSha256Hex(env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`);
  return timingSafeEqualStr(signature, expected);
}

/**
 * Fetches Razorpay payment details to confirm payment status and paid amount match the order.
 */
export async function verifyRazorpayPaymentAmountAndStatus(
  { paymentId, expectedOrderId, expectedAmountPaise },
  fetchImpl = fetch
) {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return !env.IS_PRODUCTION && process.env.ALLOW_DEV_MOCK_PAYMENT === 'true';
  }

  const res = await fetchImpl(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      method: 'GET',
      headers: {
        Authorization: razorpayBasicAuthHeader(env.RAZORPAY_KEY_ID, env.RAZORPAY_KEY_SECRET),
      },
    }
  );
  if (!res.ok) return false;
  const payment = await res.json().catch(() => null);
  if (!payment) return false;

  const validStatus = payment.status === 'captured' || payment.status === 'authorized';
  return (
    validStatus &&
    payment.order_id === expectedOrderId &&
    Number(payment.amount) === Number(expectedAmountPaise)
  );
}

/**
 * Shared idempotent fulfillment used by both /api/payment/verify and /api/payment/webhook.
 * Ensures an order is marked paid once and triggers WhatsApp confirmation exactly once.
 */
export async function fulfillPaidOrder(
  { razorpay_order_id, razorpay_payment_id, verified_via },
  fetchImpl = fetch
) {
  const { updated, order } = await markOrderPaidOnce(
    { razorpay_order_id, razorpay_payment_id, verified_via },
    fetchImpl
  );

  if (!order) {
    return { found: false, alreadyPaid: false, whatsappSent: false };
  }

  if (!updated) {
    // Already paid earlier (e.g. webhook + client verify race)
    const latest = await getOrderByRazorpayOrderId(razorpay_order_id, fetchImpl);
    return {
      found: true,
      alreadyPaid: true,
      order: latest || order,
      whatsappSent: latest?.wa_status === 'sent' || latest?.wa_status === 'simulated',
    };
  }

  const [waResult, adminWaResult] = await Promise.all([
    sendOrderConfirmationWhatsApp(
      {
        toPhone: order.customer_phone,
        customerName: order.customer_name,
        templateTitle: order.template_title,
        orderId: order.razorpay_order_id,
        weddingDate: order.wedding_date,
      },
      fetchImpl
    ),
    sendAdminOrderAlertWhatsApp(
      {
        orderId: order.razorpay_order_id,
        paymentId: razorpay_payment_id,
        templateTitle: order.template_title,
        amountPaise: order.amount_paise,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        weddingDate: order.wedding_date,
      },
      fetchImpl
    ),
  ]);

  await updateOrderWhatsAppStatus(
    order.razorpay_order_id,
    {
      wa_status: waResult.success ? (waResult.simulated ? 'simulated' : 'sent') : 'failed',
      wa_message_id: waResult.messageId || null,
      wa_error: waResult.error || null,
    },
    fetchImpl
  );

  return {
    found: true,
    alreadyPaid: false,
    order,
    whatsappSent: waResult.success,
    adminWhatsappSent: adminWaResult.success,
    whatsappSimulated: Boolean(waResult.simulated),
  };
}

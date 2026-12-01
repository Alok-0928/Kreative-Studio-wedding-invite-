import { getEnv } from './env.js';
import { normalizePhoneNumber, isValidNormalizedPhone, sanitizeText } from './security.js';

/**
 * Builds a Meta WhatsApp Cloud API Utility Template payload.
 * Business-initiated messages to new customers MUST use an approved `template`
 * (Meta rejects free-form `text` outside the 24-hour customer reply window).
 */
export function buildTemplateMessagePayload({
  toPhone,
  templateName,
  languageCode,
  bodyParams,
}) {
  const recipient = normalizePhoneNumber(toPhone);
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: recipient,
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode || 'en' },
      components: [
        {
          type: 'body',
          parameters: bodyParams.map((val) => ({
            type: 'text',
            text: sanitizeText(String(val ?? ''), 80) || '-',
          })),
        },
      ],
    },
  };
}

/**
 * Builds the Customer Welcome & Confirmation template payload (4 variables).
 */
export function buildOrderConfirmationPayload({
  toPhone,
  customerName,
  templateTitle,
  orderId,
  weddingDate,
  templateName,
  languageCode,
}) {
  return buildTemplateMessagePayload({
    toPhone,
    templateName,
    languageCode,
    bodyParams: [
      sanitizeText(customerName, 60) || 'Valued Couple',
      sanitizeText(templateTitle, 60) || 'Wedding Invitation',
      sanitizeText(orderId, 60) || '-',
      sanitizeText(weddingDate, 40) || 'To be shared',
    ],
  });
}

/**
 * Builds the Studio Admin New-Order Alert template payload (6 variables).
 */
export function buildAdminOrderAlertPayload({
  toPhone,
  orderId,
  paymentId,
  templateTitle,
  amountLabel,
  customerName,
  customerPhone,
  weddingDate,
  templateName,
  languageCode,
}) {
  return buildTemplateMessagePayload({
    toPhone,
    templateName,
    languageCode,
    bodyParams: [
      sanitizeText(orderId, 60) || '-',
      sanitizeText(paymentId, 60) || '-',
      sanitizeText(templateTitle, 60) || 'Wedding Invitation',
      sanitizeText(amountLabel, 24) || 'Rs. 599',
      sanitizeText(customerName, 60) || 'Valued Couple',
      `${normalizePhoneNumber(customerPhone) || '-'} | Date: ${sanitizeText(weddingDate, 30) || 'TBD'}`,
    ],
  });
}

/**
 * Shared Meta WhatsApp Cloud API dispatcher with mock fallback and 1 retry on 5xx.
 */
async function dispatchWhatsAppPayload(payload, fetchImpl = fetch) {
  const env = getEnv();
  if (!isValidNormalizedPhone(payload.to)) {
    return { success: false, simulated: false, error: 'Invalid WhatsApp phone number' };
  }

  if (env.META_WA_MOCK_MODE || !env.META_WA_ACCESS_TOKEN || !env.META_WA_PHONE_NUMBER_ID) {
    const masked = payload.to.replace(/^(\d{2})\d+(\d{4})$/, '$1****$2');
    console.log(`[WhatsApp Mock Mode] Simulated template "${payload.template.name}" to ${masked}`);
    return {
      success: true,
      simulated: true,
      messageId: `mock_wamid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      payload,
    };
  }

  const url = `https://graph.facebook.com/${env.META_WA_API_VERSION}/${env.META_WA_PHONE_NUMBER_ID}/messages`;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.META_WA_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        return {
          success: true,
          simulated: false,
          messageId: data?.messages?.[0]?.id || 'wamid_unknown',
        };
      }

      const errMsg = data?.error?.message || `Meta API HTTP ${res.status}`;
      if (res.status >= 500 && attempt < 2) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      return { success: false, simulated: false, error: errMsg };
    } catch (err) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      return { success: false, simulated: false, error: err.message || 'WhatsApp request failed' };
    }
  }

  return { success: false, simulated: false, error: 'WhatsApp dispatch failed' };
}

/**
 * 1. Sends automated Welcome & Order Confirmation to the customer.
 */
export async function sendOrderConfirmationWhatsApp(
  { toPhone, customerName, templateTitle, orderId, weddingDate },
  fetchImpl = fetch
) {
  const env = getEnv();
  const payload = buildOrderConfirmationPayload({
    toPhone,
    customerName,
    templateTitle,
    orderId,
    weddingDate,
    templateName: env.META_WA_ORDER_TEMPLATE_NAME,
    languageCode: env.META_WA_TEMPLATE_LANG,
  });
  return dispatchWhatsAppPayload(payload, fetchImpl);
}

/**
 * 2. Sends automated New-Order Alert with full details to the Studio WhatsApp number.
 */
export async function sendAdminOrderAlertWhatsApp(
  { orderId, paymentId, templateTitle, amountPaise, customerName, customerPhone, weddingDate },
  fetchImpl = fetch
) {
  const env = getEnv();
  if (!env.ADMIN_WA_PHONE) {
    return { success: false, simulated: false, error: 'ADMIN_WA_PHONE not configured' };
  }
  const amountRupees = Math.round(Number(amountPaise || 59900) / 100);
  const payload = buildAdminOrderAlertPayload({
    toPhone: env.ADMIN_WA_PHONE,
    orderId,
    paymentId,
    templateTitle,
    amountLabel: `Rs. ${amountRupees}`,
    customerName,
    customerPhone,
    weddingDate,
    templateName: env.META_WA_ADMIN_TEMPLATE_NAME,
    languageCode: env.META_WA_TEMPLATE_LANG,
  });
  return dispatchWhatsAppPayload(payload, fetchImpl);
}

/**
 * Meta Pixel event helpers (calls window.fbq initialized in index.html).
 */

export function trackEvent(name, params = {}, eventId) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    if (eventId) window.fbq('track', name, params, { eventID: eventId });
    else window.fbq('track', name, params);
  } catch {
    // ignore pixel errors
  }
}

export function parsePriceValue(priceStr) {
  const num = parseInt(String(priceStr || '').replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(num) && num > 0 ? num : 599;
}

export function trackDemoView(template) {
  if (!template) return;
  trackEvent('ViewContent', {
    content_ids: [template.id],
    content_name: template.title,
    content_type: 'product',
    value: parsePriceValue(template.price),
    currency: 'INR',
  });
}

export function trackLead(template) {
  if (!template) return;
  trackEvent('Lead', {
    content_ids: [template.id],
    content_name: template.title,
    value: parsePriceValue(template.price),
    currency: 'INR',
  });
}

export function trackInitiateCheckout(template) {
  if (!template) return;
  trackEvent('InitiateCheckout', {
    content_ids: [template.id],
    content_name: template.title,
    content_type: 'product',
    value: parsePriceValue(template.price),
    currency: 'INR',
  });
}

export function trackPurchase(template, orderId, amountInPaise) {
  if (!template || typeof window === 'undefined') return;
  const key = orderId ? `fb_purchase_${orderId}` : null;
  if (key && window.sessionStorage?.getItem(key)) return;
  const amountInRupees =
    typeof amountInPaise === 'number' && amountInPaise > 0
      ? amountInPaise / 100
      : parsePriceValue(template.price);
  trackEvent(
    'Purchase',
    {
      content_ids: [template.id],
      content_name: template.title,
      content_type: 'product',
      value: amountInRupees,
      currency: 'INR',
    },
    orderId
  );
  if (key) window.sessionStorage?.setItem(key, '1');
}

export function trackContact(template) {
  trackEvent(
    'Contact',
    template ? { content_ids: [template.id], content_name: template.title } : {}
  );
}

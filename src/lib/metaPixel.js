/**
 * Meta Pixel event helpers (calls base functions injected in index.html).
 */

export function parsePriceValue(priceStr) {
  const num = parseInt(String(priceStr || '').replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(num) && num > 0 ? num : 599;
}

export function trackDemoView(template) {
  if (typeof window === 'undefined' || typeof window.trackDemoView !== 'function' || !template) return;
  window.trackDemoView({
    content_ids: [template.id],
    content_name: template.title,
    content_type: 'product',
    value: parsePriceValue(template.price),
    currency: 'INR',
  });
}

export function trackLead(template) {
  if (typeof window === 'undefined' || typeof window.trackLead !== 'function' || !template) return;
  window.trackLead({
    content_ids: [template.id],
    content_name: template.title,
    value: parsePriceValue(template.price),
    currency: 'INR',
  });
}

export function trackInitiateCheckout(template) {
  if (typeof window === 'undefined' || typeof window.trackInitiateCheckout !== 'function' || !template) return;
  window.trackInitiateCheckout({
    content_ids: [template.id],
    content_name: template.title,
    content_type: 'product',
    value: parsePriceValue(template.price),
    currency: 'INR',
  });
}

export function trackPurchase(template, orderId, amountInPaise) {
  if (typeof window === 'undefined' || typeof window.trackPurchase !== 'function' || !template) return;
  const key = orderId ? `fb_purchase_${orderId}` : null;
  if (key && window.sessionStorage?.getItem(key)) return;
  const amountInRupees =
    typeof amountInPaise === 'number' && amountInPaise > 0
      ? amountInPaise / 100
      : parsePriceValue(template.price);
  window.trackPurchase(amountInRupees, {
    content_ids: [template.id],
    content_name: template.title,
    content_type: 'product',
  }, orderId);
  if (key) window.sessionStorage?.setItem(key, '1');
}

export function trackContact(template) {
  if (typeof window === 'undefined' || typeof window.trackContact !== 'function') return;
  window.trackContact(
    template
      ? { content_ids: [template.id], content_name: template.title }
      : undefined
  );
}

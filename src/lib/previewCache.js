import { SITE_CONFIG } from '../config/siteConfig';

const tokenCache = new Map();
const inFlight = new Map();
const CLIENT_CACHE_MS = 90 * 1000;

export function getPreviewUrl(templateId) {
  if (!templateId) return Promise.reject(new Error('Missing templateId'));

  const cached = tokenCache.get(templateId);
  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.url);
  }

  if (inFlight.has(templateId)) {
    return inFlight.get(templateId);
  }

  const req = fetch(`${SITE_CONFIG.apiBaseUrl}/preview-token?id=${encodeURIComponent(templateId)}`)
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Preview unavailable'))))
    .then((data) => {
      const url = data?.token
        ? `${SITE_CONFIG.apiBaseUrl}/preview?id=${encodeURIComponent(templateId)}&t=${encodeURIComponent(data.token)}`
        : data?.url;
      if (!url) throw new Error('Preview URL missing');
      const ttlMs = data?.expiresIn ? Math.max(30_000, (data.expiresIn - 25) * 1000) : CLIENT_CACHE_MS;
      tokenCache.set(templateId, { url, expiresAt: Date.now() + ttlMs });
      return url;
    })
    .finally(() => {
      inFlight.delete(templateId);
    });

  inFlight.set(templateId, req);
  return req;
}

export function prefetchPreviewUrl(templateId) {
  if (!templateId) return;
  getPreviewUrl(templateId).catch(() => {});
}

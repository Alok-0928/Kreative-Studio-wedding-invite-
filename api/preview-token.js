import crypto from 'crypto';
import { assertEnv, getEnv } from './_lib/env.js';
import { getCatalogTemplate } from './_lib/catalog.js';
import {
  applyCorsHeaders,
  checkRateLimit,
  createSignedToken,
  getClientIp,
} from './_lib/security.js';

export default function handler(req, res) {
  if (!applyCorsHeaders(req, res, { allowMethods: 'GET,OPTIONS' })) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const ip = getClientIp(req);
  const limit = checkRateLimit(`preview-token:${ip}`, { max: 90, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Too many preview requests' });
  }

  try {
    const env = getEnv();
    if (env.IS_PRODUCTION) {
      assertEnv(['PREVIEW_TOKEN_SECRET']);
    }

    const template = getCatalogTemplate(req.query?.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const token = createSignedToken(
      { id: template.id, nonce: crypto.randomBytes(6).toString('hex') },
      env.PREVIEW_TOKEN_SECRET,
      env.PREVIEW_TOKEN_TTL_SECONDS
    );

    return res.status(200).json({
      id: template.id,
      token,
      url: `/api/preview?id=${encodeURIComponent(template.id)}&t=${encodeURIComponent(token)}`,
      expiresIn: env.PREVIEW_TOKEN_TTL_SECONDS,
    });
  } catch (err) {
    console.error('[preview-token error]:', err?.message || err);
    return res.status(500).json({ error: 'Failed to issue preview token' });
  }
}

import { getEnv } from './_lib/env.js';
import { applyRateLimitHeaders, enforceRateLimit } from './_lib/rateLimit.js';
import { applyCorsHeaders, assertRequestGuards, getClientIp } from './_lib/security.js';

export default async function handler(req, res) {
  if (!applyCorsHeaders(req, res, { allowMethods: 'GET,OPTIONS' })) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    assertRequestGuards(req);
    const ip = getClientIp(req);
    const rl = await enforceRateLimit(`health:${ip}`, { max: 60, windowMs: 5 * 60 * 1000 });
    applyRateLimitHeaders(res, rl);
    if (!rl.allowed) {
      return res.status(429).json({ error: 'Too many requests. Please slow down.' });
    }
  } catch (err) {
    return res.status(err?.status || 400).json({ error: err?.message || 'Bad request' });
  }

  const env = getEnv();
  return res.status(200).json({
    status: 'ok',
    service: 'kreative-studio-api',
    environment: env.VERCEL_ENV,
    configured: {
      razorpay: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
      razorpayWebhook: Boolean(env.RAZORPAY_WEBHOOK_SECRET),
      supabase: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
      rateLimitDistributed: Boolean(
        (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) ||
        (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY)
      ),
      manualWhatsAppHandoff: true,
      previewToken: Boolean(env.PREVIEW_TOKEN_SECRET),
    },
  });
}

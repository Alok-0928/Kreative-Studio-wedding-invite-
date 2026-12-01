import { getEnv } from './_lib/env.js';
import { applyCorsHeaders } from './_lib/security.js';

export default function handler(req, res) {
  if (!applyCorsHeaders(req, res, { allowMethods: 'GET,OPTIONS' })) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const env = getEnv();
  return res.status(200).json({
    status: 'ok',
    service: 'kreative-studio-api',
    environment: env.VERCEL_ENV,
    configured: {
      razorpay: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
      razorpayWebhook: Boolean(env.RAZORPAY_WEBHOOK_SECRET),
      supabase: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
      whatsappLive: Boolean(!env.META_WA_MOCK_MODE && env.META_WA_PHONE_NUMBER_ID && env.META_WA_ACCESS_TOKEN),
      whatsappMockMode: env.META_WA_MOCK_MODE,
      previewToken: Boolean(env.PREVIEW_TOKEN_SECRET),
    },
  });
}

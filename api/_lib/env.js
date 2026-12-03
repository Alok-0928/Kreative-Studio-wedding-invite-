/**
 * Environment configuration loader for Vercel Serverless Functions.
 * Fails closed in production if required secrets are missing or left as placeholders.
 */

const WEAK_SECRETS = new Set([
  '',
  'test_secret_placeholder',
  'changeme',
  'secret',
  'default',
]);

function normalizeOrigin(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/+$/, '');
  }
}

function addOrigin(list, raw) {
  const clean = normalizeOrigin(raw);
  if (clean && !list.includes(clean)) {
    list.push(clean);
  }
}

export function isProduction() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
}

export function getEnv() {
  const prod = isProduction();
  const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '';
  const vercelBranchUrl = process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : '';

  const env = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    VERCEL_ENV: process.env.VERCEL_ENV || 'development',
    IS_PRODUCTION: prod,

    // Allowed origins for CORS and iframe frame-ancestors
    ALLOWED_ORIGINS: [],
    CLIENT_URL:
      normalizeOrigin(process.env.CLIENT_URL) ||
      vercelProdUrl ||
      vercelUrl ||
      'http://localhost:3000',

    // Razorpay
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
    RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || '',

    // Supabase (Server-only service role / secret key)
    SUPABASE_URL: normalizeOrigin(process.env.SUPABASE_URL),
    SUPABASE_SERVICE_ROLE_KEY: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),

    // Signed Preview Token
    PREVIEW_TOKEN_SECRET:
      process.env.PREVIEW_TOKEN_SECRET || (prod ? '' : 'dev_only_preview_secret_do_not_use_in_prod'),
    PREVIEW_TOKEN_TTL_SECONDS: parseInt(process.env.PREVIEW_TOKEN_TTL_SECONDS || '120', 10),

    // Meta WhatsApp Cloud API (Customer Welcome + Studio Admin Alert)
    META_WA_PHONE_NUMBER_ID: process.env.META_WA_PHONE_NUMBER_ID || '',
    META_WA_ACCESS_TOKEN: process.env.META_WA_ACCESS_TOKEN || '',
    META_WA_API_VERSION: process.env.META_WA_API_VERSION || 'v21.0',
    META_WA_ORDER_TEMPLATE_NAME:
      process.env.META_WA_ORDER_TEMPLATE_NAME || 'kreativestudio_order_confirmed',
    META_WA_ADMIN_TEMPLATE_NAME:
      process.env.META_WA_ADMIN_TEMPLATE_NAME || 'kreativestudio_new_order_alert',
    // Hardcoded placeholder removed: ADMIN_WA_PHONE: process.env.ADMIN_WA_PHONE || '919876543210',
    ADMIN_WA_PHONE: process.env.ADMIN_WA_PHONE || '',
    META_WA_TEMPLATE_LANG: process.env.META_WA_TEMPLATE_LANG || 'en',
    META_WA_WEBHOOK_VERIFY_TOKEN: process.env.META_WA_WEBHOOK_VERIFY_TOKEN || '',
    META_APP_SECRET: process.env.META_APP_SECRET || '',
    META_WA_MOCK_MODE:
      process.env.META_WA_MOCK_MODE === 'true' || !process.env.META_WA_ACCESS_TOKEN,
  };

  for (const raw of (process.env.ALLOWED_ORIGINS || '').split(',')) {
    addOrigin(env.ALLOWED_ORIGINS, raw);
  }
  addOrigin(env.ALLOWED_ORIGINS, vercelUrl);
  addOrigin(env.ALLOWED_ORIGINS, vercelProdUrl);
  addOrigin(env.ALLOWED_ORIGINS, vercelBranchUrl);
  addOrigin(env.ALLOWED_ORIGINS, env.CLIENT_URL);
  if (!prod) {
    for (const local of [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
    ]) {
      if (!env.ALLOWED_ORIGINS.includes(local)) env.ALLOWED_ORIGINS.push(local);
    }
  }

  return env;
}

/**
 * Throws if any required secret for the given capability is missing in production.
 * @param {string[]} requiredKeys
 */
export function assertEnv(requiredKeys) {
  const env = getEnv();
  const missing = [];
  for (const key of requiredKeys) {
    const val = String(env[key] ?? '').trim();
    if (!val || WEAK_SECRETS.has(val)) {
      missing.push(key);
    }
  }
  if (missing.length > 0) {
    throw new Error(`Missing required server environment configuration: ${missing.join(', ')}`);
  }
  if (env.IS_PRODUCTION && env.PREVIEW_TOKEN_SECRET.length < 32) {
    throw new Error('PREVIEW_TOKEN_SECRET must be at least 32 characters in production');
  }
  return env;
}

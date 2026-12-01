import crypto from 'crypto';
import { getEnv } from './env.js';

const rateLimitStore = new Map();

/** Constant-time string comparison using SHA-256 digests to prevent length/timing leaks. */
export function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function hmacSha256Hex(secret, payload) {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  return Buffer.from(b64, 'base64').toString('utf8');
}

/**
 * Creates a short-lived HMAC-SHA256 signed token.
 */
export function createSignedToken(payload, secret, ttlSeconds) {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + ttlSeconds;
  const encoded = base64UrlEncode(JSON.stringify({ ...payload, iat, exp }));
  const sig = base64UrlEncode(crypto.createHmac('sha256', secret).update(encoded).digest());
  return `${encoded}.${sig}`;
}

/**
 * Verifies a signed token and checks expiration. Returns null on any failure.
 */
export function verifySignedToken(token, secret) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', secret).update(encoded).digest()
    );
    if (!timingSafeEqualStr(sig, expectedSig)) return null;
    const parsed = JSON.parse(base64UrlDecode(encoded));
    const now = Math.floor(Date.now() / 1000);
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < now) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Normalizes phone numbers to E.164 digits without '+' (defaults 10-digit Indian numbers to 91). */
export function normalizePhoneNumber(phone) {
  if (typeof phone !== 'string') return '';
  let cleaned = phone.replace(/[^0-9]/g, '').replace(/^0+/, '');
  if (cleaned.length === 10) cleaned = `91${cleaned}`;
  return cleaned;
}

export function isValidNormalizedPhone(digits) {
  return typeof digits === 'string' && /^[1-9][0-9]{9,14}$/.test(digits);
}

export function sanitizeText(value, maxLen = 120) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getClientIp(req) {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

/**
 * In-memory per-instance sliding-window rate limiter (pair with Vercel WAF in production).
 */
export function checkRateLimit(key, { max = 30, windowMs = 15 * 60 * 1000 } = {}) {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (rateLimitStore.get(key) || []).filter((ts) => ts > windowStart);
  if (timestamps.length >= max) {
    rateLimitStore.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }
  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return { allowed: true, remaining: max - timestamps.length };
}

/**
 * Checks if request origin is allowed and sets CORS + security headers.
 * Returns false if an explicit disallowed Origin was provided.
 */
export function applyCorsHeaders(req, res, { allowMethods = 'GET,POST,OPTIONS' } = {}) {
  const env = getEnv();
  const origin = req.headers?.origin;

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Vary', 'Origin');

  if (!origin) return true;

  if (!env.ALLOWED_ORIGINS.includes(origin)) {
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', allowMethods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  return true;
}

/** Reads raw request Buffer (used for webhook HMAC verification). */
export async function readRawBody(req, maxBytes = 1024 * 1024) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8');

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Request payload exceeds maximum allowed size');
    }
    chunks.push(buf);
  }
  if (chunks.length > 0) return Buffer.concat(chunks);
  if (req.body && typeof req.body === 'object') {
    return Buffer.from(JSON.stringify(req.body), 'utf8');
  }
  return Buffer.alloc(0);
}

export async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  const raw = await readRawBody(req);
  if (!raw.length) return {};
  return JSON.parse(raw.toString('utf8'));
}

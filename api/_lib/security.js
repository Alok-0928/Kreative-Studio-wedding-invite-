import crypto from 'crypto';
import { getEnv } from './env.js';
import { checkMemoryRateLimit } from './rateLimit.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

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
  if (typeof digits !== 'string' || !/^[1-9][0-9]{10,14}$/.test(digits)) {
    return false;
  }
  // Reject repeated dummy digits (e.g. 919999999999 or 910000000000)
  const local = digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits;
  if (/^(\d)\1{7,}$/.test(local)) return false;
  // Indian 10-digit mobiles must start with 6-9
  if (digits.startsWith('91') && digits.length === 12 && !/^[6-9][0-9]{9}$/.test(local)) {
    return false;
  }
  return true;
}

export function isValidCustomerName(name) {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 80) return false;
  // Require at least 2 letters and only letters, spaces, &, ., ', -
  const letters = (trimmed.match(/\p{L}/gu) || []).length;
  return letters >= 2 && /^[\p{L}\s&.'-]+$/u.test(trimmed);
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
  // Prefer Vercel edge-populated non-spoofable client IP headers before generic X-Forwarded-For
  const vercelXff = req.headers?.['x-vercel-forwarded-for'];
  if (typeof vercelXff === 'string' && vercelXff.length > 0) {
    return vercelXff.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

/**
 * Synchronous in-memory helper retained for backwards compatibility (delegates to rateLimit.js).
 */
export function checkRateLimit(key, opts) {
  return checkMemoryRateLimit(key, opts);
}

/**
 * Validates URL length, Content-Type (for JSON POST), and Content-Length before body parsing.
 */
export function assertRequestGuards(req, { requireJson = false, maxBytes = 16 * 1024 } = {}) {
  const url = String(req.url || '');
  if (url.length > 1024) {
    throw new HttpError(414, 'Request URI too long');
  }
  if (requireJson) {
    const ct = String(req.headers?.['content-type'] || '').toLowerCase();
    if (ct && !ct.includes('application/json')) {
      throw new HttpError(415, 'Content-Type must be application/json');
    }
  }
  const contentLen = Number(req.headers?.['content-length'] || 0);
  if (Number.isFinite(contentLen) && contentLen > maxBytes) {
    throw new HttpError(413, 'Request payload exceeds maximum allowed size');
  }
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
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > maxBytes) throw new HttpError(413, 'Request payload exceeds maximum allowed size');
    return req.body;
  }
  if (typeof req.body === 'string') {
    const buf = Buffer.from(req.body, 'utf8');
    if (buf.length > maxBytes) throw new HttpError(413, 'Request payload exceeds maximum allowed size');
    return buf;
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new HttpError(413, 'Request payload exceeds maximum allowed size');
    }
    chunks.push(buf);
  }
  if (chunks.length > 0) return Buffer.concat(chunks);
  if (req.body && typeof req.body === 'object') {
    const buf = Buffer.from(JSON.stringify(req.body), 'utf8');
    if (buf.length > maxBytes) throw new HttpError(413, 'Request payload exceeds maximum allowed size');
    return buf;
  }
  return Buffer.alloc(0);
}

export async function parseJsonBody(req, maxBytes = 16 * 1024) {
  assertRequestGuards(req, { requireJson: true, maxBytes });
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    const size = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (size > maxBytes) throw new HttpError(413, 'Request payload exceeds maximum allowed size');
    return req.body;
  }
  const raw = await readRawBody(req, maxBytes);
  if (!raw.length) return {};
  try {
    return JSON.parse(raw.toString('utf8'));
  } catch {
    throw new HttpError(400, 'Malformed JSON request body');
  }
}

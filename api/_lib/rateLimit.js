import { getEnv, isProduction } from './env.js';
import { supabaseRpc } from './supabase.js';

const memoryBuckets = new Map();

/**
 * Local per-instance burst limiter.
 * Also acts as a fast pre-filter in front of Supabase so flooded lambdas
 * reject in <1ms without hammering the database.
 */
export function checkMemoryRateLimit(key, { max = 30, windowMs = 15 * 60 * 1000 } = {}) {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (memoryBuckets.get(key) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= max) {
    memoryBuckets.set(key, timestamps);
    const oldest = timestamps[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return { allowed: false, limit: max, remaining: 0, retryAfterSeconds, source: 'memory' };
  }

  timestamps.push(now);
  memoryBuckets.set(key, timestamps);
  if (memoryBuckets.size > 5000) {
    // Evict oldest entry to bound memory during sustained scans
    const firstKey = memoryBuckets.keys().next().value;
    if (firstKey) memoryBuckets.delete(firstKey);
  }

  return {
    allowed: true,
    limit: max,
    remaining: Math.max(0, max - timestamps.length),
    retryAfterSeconds: 0,
    source: 'memory',
  };
}

/**
 * Optional Upstash Redis REST sliding window (if UPSTASH_REDIS_REST_URL/TOKEN are set).
 */
async function checkUpstashRateLimit(key, { max, windowSeconds }, fetchImpl = fetch) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const cleanUrl = url.replace(/\/+$/, '');
  const redisKey = `rl:${key}`;
  const res = await fetchImpl(`${cleanUrl}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      ['INCR', redisKey],
      ['EXPIRE', redisKey, windowSeconds, 'NX'],
      ['TTL', redisKey],
    ]),
  });

  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  const data = await res.json();
  const count = Number(data?.[0]?.result ?? 1);
  const ttl = Math.max(1, Number(data?.[2]?.result ?? windowSeconds));

  return {
    allowed: count <= max,
    limit: max,
    remaining: Math.max(0, max - count),
    retryAfterSeconds: count <= max ? 0 : ttl,
    source: 'upstash',
  };
}

/**
 * Distributed multi-layer rate limiter:
 *  1. Fast in-memory burst pre-filter (zero DB cost when an instance is flooded)
 *  2. Upstash Redis REST (if configured) OR Supabase Postgres atomic RPC across all instances
 *  3. Safe memory fallback if DB is temporarily unreachable or in local tests
 */
export async function enforceRateLimit(
  key,
  { max = 30, windowMs = 15 * 60 * 1000 } = {},
  fetchImpl = fetch
) {
  // 1. Pre-check local memory without mutating until distributed check succeeds (or reject immediately if already over cap)
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = (memoryBuckets.get(key) || []).filter((ts) => ts > windowStart);
  if (existing.length >= max) {
    memoryBuckets.set(key, existing);
    const oldest = existing[0] || now;
    return {
      allowed: false,
      limit: max,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
      source: 'memory-shield',
    };
  }

  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const env = getEnv();

  // 2. Distributed store check (Upstash Redis if configured, else Supabase atomic RPC)
  try {
    const upstash = await checkUpstashRateLimit(key, { max, windowSeconds }, fetchImpl);
    if (upstash) {
      checkMemoryRateLimit(key, { max, windowMs });
      return upstash;
    }

    if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
      const rpcData = await supabaseRpc(
        'check_rate_limit',
        { p_bucket_key: key, p_max: max, p_window_seconds: windowSeconds },
        fetchImpl
      );
      const row = Array.isArray(rpcData) ? rpcData[0] : rpcData;
      if (row && typeof row.allowed === 'boolean') {
        checkMemoryRateLimit(key, { max, windowMs });
        return {
          allowed: row.allowed,
          limit: max,
          remaining: Number(row.remaining ?? 0),
          retryAfterSeconds: Number(row.retry_after_seconds ?? 0),
          source: 'supabase',
        };
      }
    }
  } catch (err) {
    if (isProduction()) {
      console.error('[RateLimit Distributed Fallback]:', err?.message || err);
    }
  }

  // 3. Local memory fallback (test/dev or transient DB failure)
  return checkMemoryRateLimit(key, { max, windowMs });
}

export function applyRateLimitHeaders(res, result) {
  if (!result) return;
  res.setHeader('X-RateLimit-Limit', String(result.limit));
  res.setHeader('X-RateLimit-Remaining', String(result.remaining));
  if (!result.allowed && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
}

export function __resetRateLimitForTests() {
  memoryBuckets.clear();
}

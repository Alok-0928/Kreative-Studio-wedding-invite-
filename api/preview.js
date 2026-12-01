import fs from 'fs';
import path from 'path';
import { assertEnv, getEnv } from './_lib/env.js';
import { getCatalogTemplate } from './_lib/catalog.js';
import {
  checkRateLimit,
  escapeHtml,
  getClientIp,
  verifySignedToken,
} from './_lib/security.js';

const PRIVATE_DEMOS_DIR = path.resolve(process.cwd(), 'private_demos');

function buildFrameAncestorsHeader(allowedOrigins) {
  const cleanOrigins = allowedOrigins.filter((o) => /^https?:\/\/[^\s;]+$/i.test(o));
  return `frame-ancestors 'self' ${cleanOrigins.join(' ')}`.trim();
}

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const ip = getClientIp(req);
  const limit = checkRateLimit(`preview:${ip}`, { max: 90, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    return res.status(429).send('Too many preview requests. Please try again shortly.');
  }

  try {
    const env = getEnv();
    if (env.IS_PRODUCTION) {
      assertEnv(['PREVIEW_TOKEN_SECRET']);
    }

    const template = getCatalogTemplate(req.query?.id);
    const token = typeof req.query?.t === 'string' ? req.query.t : '';
    const payload = verifySignedToken(token, env.PREVIEW_TOKEN_SECRET);

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Content-Security-Policy', buildFrameAncestorsHeader(env.ALLOWED_ORIGINS));

    if (!template || !payload || payload.id !== template.id) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(401).send(
        `<!doctype html><html lang="en"><body style="margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fbf8f3;color:#1f1a17;text-align:center;padding:24px;"><div><h2 style="margin:0 0 8px">Preview link expired</h2><p style="margin:0;color:#6b625b">Please reopen the live demo on ${escapeHtml(env.CLIENT_URL)}.</p></div></body></html>`
      );
    }

    const safeFile = `${path.basename(template.id)}.html`;
    const filePath = path.resolve(PRIVATE_DEMOS_DIR, safeFile);
    if (!filePath.startsWith(PRIVATE_DEMOS_DIR + path.sep) || !fs.existsSync(filePath)) {
      return res.status(404).send('Demo preview not found');
    }

    const html = fs.readFileSync(filePath, 'utf8');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (err) {
    console.error('[preview error]:', err?.message || err);
    return res.status(500).send('Unable to load preview');
  }
}

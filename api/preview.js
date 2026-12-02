import fs from 'fs';
import path from 'path';
import { assertEnv, getEnv } from './_lib/env.js';
import { getCatalogTemplate } from './_lib/catalog.js';
import { applyRateLimitHeaders, checkMemoryRateLimit } from './_lib/rateLimit.js';
import {
  assertRequestGuards,
  escapeHtml,
  getClientIp,
  verifySignedToken,
} from './_lib/security.js';

const PRIVATE_DEMOS_DIR = path.resolve(process.cwd(), 'private_demos');

const NO_SCROLLBAR_INJECTION =
  '<style id="ks-no-sb">html,body,*{scrollbar-width:none!important;-ms-overflow-style:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}</style>' +
  '<script>(function(){var c=Document.prototype.close;Document.prototype.close=function(){c.apply(this,arguments);try{if(!this.getElementById("ks-no-sb")){var s=this.createElement("style");s.id="ks-no-sb";s.textContent="html,body,*{scrollbar-width:none!important;-ms-overflow-style:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}";(this.head||this.documentElement).appendChild(s);}}catch(e){}};})();</script>';

const WATERMARK_AND_GUARD_INJECTION =
  '<script>(function(){var ok=false;try{ok=window.top!==window.self&&!!window.top.document.querySelector(\x27meta[name="ks-site"]\x27)}catch(e){ok=false}if(!ok){document.addEventListener("DOMContentLoaded",function(){document.body.innerHTML=\x27<div style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px;font:15px/1.5 system-ui,sans-serif;color:#1f1a17;background:#fbf8f3"><div><p style="font-size:20px;margin:0 0 6px">This is a demo preview</p><p style="margin:0;color:#6b625b">View it on the Kreative Studio website.</p></div></div>\x27});return}' +
  'function put(){if(!document.body||document.getElementById("ks-wm-pill"))return;var w=document.createElement("div");w.id="ks-wm-pill";w.style.cssText="position:fixed;bottom:14px;left:14px;z-index:99999;pointer-events:none;background:rgba(22,17,14,.74);backdrop-filter:blur(6px);color:#f8efe6;font:600 11px/1 system-ui,sans-serif;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.16);letter-spacing:.4px";w.textContent="Preview · Kreative Studio";document.body.appendChild(w)}' +
  'document.addEventListener("DOMContentLoaded",put);setInterval(put,800);' +
  '["contextmenu","dragstart","selectstart","copy"].forEach(function(v){document.addEventListener(v,function(e){e.preventDefault()},true)});' +
  'document.addEventListener("keydown",function(e){var k=(e.key||"").toLowerCase(),m=e.ctrlKey||e.metaKey;if(e.key==="F12"||(m&&(k==="u"||k==="s"||k==="p"))||(m&&e.shiftKey&&(k==="i"||k==="j"||k==="c")))e.preventDefault()},true);})();</script>';

function injectPreviewGuards(html) {
  const needsWatermark = !html.includes('ks-site');
  const injection = needsWatermark
    ? `${NO_SCROLLBAR_INJECTION}${WATERMARK_AND_GUARD_INJECTION}`
    : NO_SCROLLBAR_INJECTION;
  if (html.includes('<head>')) {
    return html.replace('<head>', `<head>${injection}`);
  }
  return `${injection}${html}`;
}

function buildFrameAncestorsHeader(allowedOrigins) {
  const cleanOrigins = allowedOrigins.filter((o) => /^https?:\/\/[^\s;]+$/i.test(o));
  return `frame-ancestors 'self' ${cleanOrigins.join(' ')}`.trim();
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    assertRequestGuards(req);
    const ip = getClientIp(req);
    // Use fast local burst shield here (distributed Supabase check already enforced in /api/preview-token)
    const limit = checkMemoryRateLimit(`preview:${ip}`, {
      max: 90,
      windowMs: 15 * 60 * 1000,
    });
    applyRateLimitHeaders(res, limit);
    if (!limit.allowed) {
      return res.status(429).send('Too many preview requests. Please try again shortly.');
    }

    const env = getEnv();
    if (env.IS_PRODUCTION) {
      assertEnv(['PREVIEW_TOKEN_SECRET']);
    }

    const template = getCatalogTemplate(req.query?.id);
    const token = typeof req.query?.t === 'string' ? req.query.t : '';
    const payload = verifySignedToken(token, env.PREVIEW_TOKEN_SECRET);

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Content-Security-Policy', buildFrameAncestorsHeader(env.ALLOWED_ORIGINS));

    if (!template || !payload || payload.id !== template.id) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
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

    // Short private browser cache avoids re-fetching ~90 KB on repeat views within the token window
    res.setHeader('Cache-Control', 'private, max-age=60');
    const html = injectPreviewGuards(fs.readFileSync(filePath, 'utf8'));
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (err) {
    if (err?.status) {
      return res.status(err.status).send(err.message);
    }
    console.error('[preview error]:', err?.message || err);
    return res.status(500).send('Unable to load preview');
  }
}

import { getEnv } from '../_lib/env.js';
import { hmacSha256Hex, readRawBody, sanitizeText, timingSafeEqualStr } from '../_lib/security.js';
import { logWhatsAppEvent, updateOrderWhatsAppStatusByMessageId } from '../_lib/supabase.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const env = getEnv();

  // Meta Webhook Verification Challenge
  if (req.method === 'GET') {
    const mode = req.query?.['hub.mode'];
    const token = req.query?.['hub.verify_token'];
    const challenge = req.query?.['hub.challenge'];

    if (
      mode === 'subscribe' &&
      env.META_WA_WEBHOOK_VERIFY_TOKEN &&
      typeof token === 'string' &&
      timingSafeEqualStr(token, env.META_WA_WEBHOOK_VERIFY_TOKEN)
    ) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(200).send(String(challenge || ''));
    }
    return res.status(403).json({ error: 'Webhook verification failed' });
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const rawBody = await readRawBody(req);

    // Verify Meta X-Hub-Signature-256 whenever META_APP_SECRET is set (mandatory in production)
    if (env.IS_PRODUCTION && !env.META_APP_SECRET) {
      return res.status(500).json({ error: 'META_APP_SECRET is required in production' });
    }
    if (env.META_APP_SECRET) {
      const sigHeader = req.headers?.['x-hub-signature-256'];
      const signature = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;
      const expected = `sha256=${hmacSha256Hex(env.META_APP_SECRET, rawBody)}`;
      if (!signature || !timingSafeEqualStr(signature, expected)) {
        return res.status(401).json({ error: 'Invalid Meta webhook signature' });
      }
    }

    const body = JSON.parse(rawBody.toString('utf8'));
    const entries = Array.isArray(body?.entry) ? body.entry : [];

    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const change of changes) {
        const value = change?.value || {};

        // 1. Track outbound delivery status updates (sent / delivered / read / failed)
        if (Array.isArray(value.statuses)) {
          for (const st of value.statuses) {
            const errInfo = Array.isArray(st.errors) && st.errors[0]
              ? `${st.errors[0].code}: ${st.errors[0].title || st.errors[0].message}`
              : null;
            if (st.id && st.status) {
              await updateOrderWhatsAppStatusByMessageId(st.id, {
                wa_status: st.status,
                wa_error: errInfo,
              });
              await logWhatsAppEvent({
                wa_message_id: st.id,
                from_phone: st.recipient_id || null,
                event_type: 'status',
                status: st.status,
                payload: st,
              });
            }
          }
        }

        // 2. Log incoming couple replies (opens 24h Meta customer service window)
        if (Array.isArray(value.messages)) {
          for (const msg of value.messages) {
            await logWhatsAppEvent({
              wa_message_id: msg.id || null,
              from_phone: msg.from || null,
              event_type: 'inbound_message',
              status: 'received',
              message_text: sanitizeText(msg?.text?.body || msg?.type || '', 1000),
              payload: msg,
            });
          }
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('[whatsapp-webhook error]:', err?.message || err);
    return res.status(500).json({ error: 'WhatsApp webhook error' });
  }
}

import { getEnv, isProduction } from './env.js';

// Dev/test-only in-memory store (never active in production)
const memoryOrders = new Map();
const memoryWaLogs = [];

function useMemoryFallback() {
  const env = getEnv();
  return !isProduction() && (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY);
}

async function supabaseFetch(path, { method = 'GET', body, headers = {} } = {}, fetchImpl = fetch) {
  const env = getEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase credentials are not configured');
  }

  const authHeaders = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    'Content-Type': 'application/json',
  };
  // Legacy service_role JWTs (eyJ...) require Bearer Authorization; newer sb_secret_ keys use apikey only.
  if (!env.SUPABASE_SERVICE_ROLE_KEY.startsWith('sb_secret_')) {
    authHeaders.Authorization = `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`;
  }

  const res = await fetchImpl(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      ...authHeaders,
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const errMsg = (data && (data.message || data.error)) || `Supabase HTTP ${res.status}`;
    throw new Error(errMsg);
  }
  return data;
}

export async function supabaseRpc(fnName, params = {}, fetchImpl = fetch) {
  return supabaseFetch(
    `rpc/${encodeURIComponent(fnName)}`,
    { method: 'POST', body: params },
    fetchImpl
  );
}

/** Creates an order record in status='created'. */
export async function createOrderRecord(order, fetchImpl = fetch) {
  const now = new Date().toISOString();
  const row = {
    razorpay_order_id: order.razorpay_order_id,
    template_id: order.template_id,
    template_title: order.template_title,
    amount_paise: order.amount_paise,
    currency: order.currency || 'INR',
    customer_name: order.customer_name,
    customer_phone: order.customer_phone,
    wedding_date: order.wedding_date || null,
    status: 'created',
    wa_status: 'pending',
    created_at: now,
    updated_at: now,
  };

  if (useMemoryFallback()) {
    memoryOrders.set(row.razorpay_order_id, { ...row });
    return { ...row };
  }

  const data = await supabaseFetch(
    'orders',
    {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: row,
    },
    fetchImpl
  );
  return Array.isArray(data) ? data[0] : data;
}

export async function getOrderByRazorpayOrderId(orderId, fetchImpl = fetch) {
  if (useMemoryFallback()) {
    return memoryOrders.get(orderId) ? { ...memoryOrders.get(orderId) } : null;
  }

  const encoded = encodeURIComponent(orderId);
  const data = await supabaseFetch(
    `orders?razorpay_order_id=eq.${encoded}&limit=1`,
    { method: 'GET' },
    fetchImpl
  );
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}

/**
 * Atomically transitions an order from status='created' -> 'paid'.
 * Returns { updated: true, order } only for the first caller (prevents duplicate WhatsApp sends).
 */
export async function markOrderPaidOnce(
  { razorpay_order_id, razorpay_payment_id, verified_via },
  fetchImpl = fetch
) {
  const now = new Date().toISOString();

  if (useMemoryFallback()) {
    const existing = memoryOrders.get(razorpay_order_id);
    if (!existing) return { updated: false, order: null };
    if (existing.status === 'paid') return { updated: false, order: { ...existing } };
    const updatedRow = {
      ...existing,
      status: 'paid',
      razorpay_payment_id,
      verified_via,
      paid_at: now,
      updated_at: now,
    };
    memoryOrders.set(razorpay_order_id, updatedRow);
    return { updated: true, order: { ...updatedRow } };
  }

  const encoded = encodeURIComponent(razorpay_order_id);
  const data = await supabaseFetch(
    `orders?razorpay_order_id=eq.${encoded}&status=eq.created`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: {
        status: 'paid',
        razorpay_payment_id,
        verified_via,
        paid_at: now,
        updated_at: now,
      },
    },
    fetchImpl
  );

  if (Array.isArray(data) && data.length > 0) {
    return { updated: true, order: data[0] };
  }
  const existing = await getOrderByRazorpayOrderId(razorpay_order_id, fetchImpl);
  return { updated: false, order: existing };
}

export async function updateOrderWhatsAppStatus(
  razorpayOrderId,
  { wa_status, wa_message_id = null, wa_error = null },
  fetchImpl = fetch
) {
  const now = new Date().toISOString();
  if (useMemoryFallback()) {
    const existing = memoryOrders.get(razorpayOrderId);
    if (existing) {
      memoryOrders.set(razorpayOrderId, {
        ...existing,
        wa_status,
        wa_message_id,
        wa_error,
        updated_at: now,
      });
    }
    return;
  }

  const encoded = encodeURIComponent(razorpayOrderId);
  await supabaseFetch(
    `orders?razorpay_order_id=eq.${encoded}`,
    {
      method: 'PATCH',
      body: { wa_status, wa_message_id, wa_error, updated_at: now },
    },
    fetchImpl
  );
}

export async function updateOrderWhatsAppStatusByMessageId(
  waMessageId,
  { wa_status, wa_error = null },
  fetchImpl = fetch
) {
  const now = new Date().toISOString();
  if (useMemoryFallback()) {
    for (const [key, row] of memoryOrders.entries()) {
      if (row.wa_message_id === waMessageId) {
        memoryOrders.set(key, { ...row, wa_status, wa_error, updated_at: now });
      }
    }
    return;
  }

  const encoded = encodeURIComponent(waMessageId);
  await supabaseFetch(
    `orders?wa_message_id=eq.${encoded}`,
    {
      method: 'PATCH',
      body: { wa_status, wa_error, updated_at: now },
    },
    fetchImpl
  );
}

export async function logWhatsAppEvent(event, fetchImpl = fetch) {
  const row = {
    wa_message_id: event.wa_message_id || null,
    from_phone: event.from_phone || null,
    event_type: event.event_type,
    status: event.status || null,
    message_text: event.message_text || null,
    payload: event.payload || {},
    created_at: new Date().toISOString(),
  };

  if (useMemoryFallback()) {
    memoryWaLogs.push(row);
    return;
  }

  await supabaseFetch('wa_messages', { method: 'POST', body: row }, fetchImpl);
}

export function __resetMemoryStoreForTests() {
  memoryOrders.clear();
  memoryWaLogs.length = 0;
}

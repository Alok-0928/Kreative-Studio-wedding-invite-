-- Kreative Studio: Supabase Postgres Schema
-- Run this once in Supabase SQL Editor.
-- RLS is enabled with NO public anon policies; only the backend service_role key can read/write.

create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  razorpay_order_id text unique not null,
  razorpay_payment_id text unique,
  template_id text not null,
  template_title text not null,
  amount_paise integer not null check (amount_paise > 0),
  currency text not null default 'INR',
  customer_name text not null,
  customer_phone text not null,
  wedding_date text,
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  wa_status text not null default 'pending' check (wa_status in ('pending', 'manual', 'simulated', 'sent', 'delivered', 'read', 'failed')),
  wa_message_id text,
  wa_error text,
  verified_via text check (verified_via in ('client_verify', 'webhook')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_wa_message_id on public.orders (wa_message_id);
create index if not exists idx_orders_customer_phone on public.orders (customer_phone);

create table if not exists public.wa_messages (
  id uuid primary key default gen_random_uuid(),
  wa_message_id text,
  from_phone text,
  event_type text not null,
  status text,
  message_text text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;
alter table public.wa_messages enable row level security;

grant all on table public.orders, public.wa_messages to service_role;

-- Distributed rate-limiting table + atomic sliding-window RPC across all Vercel instances
create table if not exists public.rate_limits (
  bucket_key text primary key,
  hit_count integer not null default 1,
  window_started_at timestamptz not null default now()
);

alter table public.rate_limits enable row level security;
grant all on table public.rate_limits to service_role;

create or replace function public.check_rate_limit(
  p_bucket_key text,
  p_max integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_window interval := make_interval(secs => greatest(1, p_window_seconds));
  v_count integer;
  v_started timestamptz;
begin
  insert into public.rate_limits (bucket_key, hit_count, window_started_at)
  values (p_bucket_key, 1, v_now)
  on conflict (bucket_key) do update
    set hit_count = case
          when public.rate_limits.window_started_at + v_window <= v_now then 1
          else public.rate_limits.hit_count + 1
        end,
        window_started_at = case
          when public.rate_limits.window_started_at + v_window <= v_now then v_now
          else public.rate_limits.window_started_at
        end
  returning public.rate_limits.hit_count, public.rate_limits.window_started_at
  into v_count, v_started;

  if v_count > p_max then
    return query select
      false,
      0,
      greatest(1, ceil(extract(epoch from ((v_started + v_window) - v_now)))::integer);
  else
    return query select
      true,
      greatest(0, p_max - v_count),
      0;
  end if;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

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
  wa_status text not null default 'pending' check (wa_status in ('pending', 'simulated', 'sent', 'delivered', 'read', 'failed')),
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

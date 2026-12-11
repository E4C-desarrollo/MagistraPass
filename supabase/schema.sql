-- MagistraPass — Supabase Schema (Phase 1 MVP)
-- Strict Boundaries:
-- 1. Active educators ONLY. Zero student tables, zero minor accounts, zero student PII.
-- 2. Zero private keys, secret seeds, or mnemonics stored anywhere in Postgres.
-- 3. Row-Level Security (RLS) enforced on every table.

create extension if not exists "pgcrypto";

-- 1. Educator Profiles (metadata + public Stellar address managed by Pollar)
create table if not exists public.educator_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  institution text default '',
  specialty text default '',
  stellar_public_key text not null check (stellar_public_key ~ '^G[A-Z2-7]{55}$'),
  pollar_subject_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Course Enrollments & Pollar Checkout Receipts (public tx hash only)
create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  educator_id uuid not null references public.educator_profiles (id) on delete cascade,
  course_id text not null,
  amount_usdc numeric(12, 2) not null,
  payment_tx_hash text not null,
  paid_at timestamptz not null default now(),
  unique (educator_id, course_id)
);

-- 3. Module Progress (educator's own progress and private planning notes)
create table if not exists public.module_progress (
  id uuid primary key default gen_random_uuid(),
  educator_id uuid not null references public.educator_profiles (id) on delete cascade,
  course_id text not null,
  module_id text not null,
  completed boolean not null default false,
  educator_note text default '',
  completed_at timestamptz,
  unique (educator_id, course_id, module_id)
);

-- 4. Verifiable Stellar Credentials (public verification code + Stellar tx hash)
create table if not exists public.stellar_credentials (
  id uuid primary key default gen_random_uuid(),
  verification_code text not null unique,
  educator_id uuid not null references public.educator_profiles (id) on delete cascade,
  course_id text not null,
  credential_title text not null,
  stellar_public_key text not null check (stellar_public_key ~ '^G[A-Z2-7]{55}$'),
  stellar_network text not null default 'testnet' check (stellar_network in ('testnet', 'mainnet')),
  transaction_hash text not null unique,
  issued_at timestamptz not null default now(),
  unique (educator_id, course_id)
);

-- 5. Post-Checkout Toolkit Entitlements (wallet-gated classroom toolkit unlock)
create table if not exists public.toolkit_entitlements (
  id uuid primary key default gen_random_uuid(),
  educator_id uuid not null references public.educator_profiles (id) on delete cascade,
  credential_id uuid not null references public.stellar_credentials (id) on delete cascade,
  toolkit_slug text not null,
  unlocked_at timestamptz not null default now(),
  unique (educator_id, toolkit_slug)
);

-- Enable Row-Level Security (OWASP A01)
alter table public.educator_profiles enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.module_progress enable row level security;
alter table public.stellar_credentials enable row level security;
alter table public.toolkit_entitlements enable row level security;

-- Owner-only policies
create policy "educators_select_own_profile"
  on public.educator_profiles for select
  using (auth.uid() = id);

create policy "educators_upsert_own_profile"
  on public.educator_profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "educators_manage_own_enrollments"
  on public.course_enrollments for all
  using (auth.uid() = educator_id)
  with check (auth.uid() = educator_id);

create policy "educators_manage_own_progress"
  on public.module_progress for all
  using (auth.uid() = educator_id)
  with check (auth.uid() = educator_id);

create policy "educators_manage_own_credentials"
  on public.stellar_credentials for all
  using (auth.uid() = educator_id)
  with check (auth.uid() = educator_id);

create policy "educators_read_own_toolkit"
  on public.toolkit_entitlements for select
  using (auth.uid() = educator_id);

-- Public zero-integration verification view (exposes ONLY verification metadata, no email or private notes)
create or replace view public.public_credential_verification as
select
  sc.verification_code,
  ep.full_name as educator_name,
  ep.specialty as educator_specialty,
  sc.course_id,
  sc.credential_title,
  sc.stellar_public_key,
  sc.stellar_network,
  sc.transaction_hash,
  sc.issued_at
from public.stellar_credentials sc
join public.educator_profiles ep on ep.id = sc.educator_id;

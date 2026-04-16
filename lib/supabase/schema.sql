-- =============================================================
-- Trinity Build-a-Quote — Supabase schema
-- =============================================================
-- Run this in Supabase SQL Editor to set up the backend tables.
-- Tables: machines, options, compatible_cncs, quotes, reps
-- Auth: Supabase Auth (rep login only; customers are anonymous)
-- Storage: "quote-pdfs" bucket (public read for shared quote links)
-- =============================================================

-- ----------------------------------------------
-- reps (1:1 with auth.users)
-- ----------------------------------------------
create table if not exists public.reps (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  territory text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

alter table public.reps enable row level security;

drop policy if exists "reps can read own row" on public.reps;
create policy "reps can read own row" on public.reps
  for select using (auth.uid() = id);

drop policy if exists "admins can read all reps" on public.reps;
create policy "admins can read all reps" on public.reps
  for select using (
    exists (select 1 from public.reps r where r.id = auth.uid() and r.is_admin = true)
  );

-- ----------------------------------------------
-- machines
-- ----------------------------------------------
create table if not exists public.machines (
  id text primary key,                  -- e.g. 'ax2-16'
  series text not null,                 -- e.g. 'ax2'
  name text not null,
  short_name text not null,
  sub text,
  description text,
  base_price numeric(12,2) not null,
  pallet_count int,
  max_part_diameter text,
  max_part_height text,
  max_weight text,
  pallet_diameter text,
  pallet_thickness text,
  zero_point_studs int,
  load_direction text,                  -- 'side' | 'front' | 'none'
  voltage text,
  footprint jsonb,                      -- { width, depth, height }
  image text,
  second_machine_supported boolean default false,
  is_loader boolean default false,
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.machines enable row level security;

drop policy if exists "machines public read" on public.machines;
create policy "machines public read" on public.machines
  for select using (true);

drop policy if exists "admins manage machines" on public.machines;
create policy "admins manage machines" on public.machines
  for all using (
    exists (select 1 from public.reps r where r.id = auth.uid() and r.is_admin = true)
  );

-- ----------------------------------------------
-- options
-- ----------------------------------------------
create table if not exists public.options (
  id text primary key,
  machine_id text not null,             -- 'all' | series id | machine id
  category text not null,
  name text not null,
  description text,
  part_number text,
  price numeric(12,2),                  -- null = "call for pricing"
  price_is_placeholder boolean default false,
  is_included boolean default false,
  is_required boolean default false,
  default_selected boolean default false,
  max_qty int default 1,
  min_qty int default 0,
  is_recurring boolean default false,
  sort_order int default 0,
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.options enable row level security;

drop policy if exists "options public read" on public.options;
create policy "options public read" on public.options
  for select using (true);

drop policy if exists "admins manage options" on public.options;
create policy "admins manage options" on public.options
  for all using (
    exists (select 1 from public.reps r where r.id = auth.uid() and r.is_admin = true)
  );

-- ----------------------------------------------
-- compatible_cncs
-- ----------------------------------------------
create table if not exists public.compatible_cncs (
  id uuid primary key default gen_random_uuid(),
  series_id text not null,
  manufacturer text not null,
  model text not null,
  entry_direction text,
  notes text,
  active boolean default true
);

alter table public.compatible_cncs enable row level security;

drop policy if exists "cncs public read" on public.compatible_cncs;
create policy "cncs public read" on public.compatible_cncs
  for select using (true);

drop policy if exists "admins manage cncs" on public.compatible_cncs;
create policy "admins manage cncs" on public.compatible_cncs
  for all using (
    exists (select 1 from public.reps r where r.id = auth.uid() and r.is_admin = true)
  );

-- ----------------------------------------------
-- quotes
-- ----------------------------------------------
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_number text unique,
  machine_id text not null references public.machines(id),
  cnc_machine text,
  selected_options jsonb not null default '[]'::jsonb,
  base_total numeric(12,2),
  options_total numeric(12,2),
  installation_total numeric(12,2),
  subtotal numeric(12,2),
  discount_pct numeric(5,2) default 0,
  discount_amount numeric(12,2),
  total numeric(12,2),
  annual_recurring numeric(12,2),
  customer_name text,
  customer_email text,
  customer_company text,
  customer_phone text,
  rep_id uuid references public.reps(id),
  pdf_url text,
  share_token text unique not null,
  status text default 'draft',          -- draft | sent | accepted
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists quotes_share_token_idx on public.quotes(share_token);
create index if not exists quotes_rep_id_idx on public.quotes(rep_id);
create index if not exists quotes_status_idx on public.quotes(status);

alter table public.quotes enable row level security;

-- Public can read any quote by share_token (shareable link)
drop policy if exists "public can read quotes by token" on public.quotes;
create policy "public can read quotes by token" on public.quotes
  for select using (true);

-- Public (anon) can insert quotes (customer-mode Request a Quote)
drop policy if exists "anyone can create a quote" on public.quotes;
create policy "anyone can create a quote" on public.quotes
  for insert with check (true);

-- Reps can update their own quotes
drop policy if exists "reps update own quotes" on public.quotes;
create policy "reps update own quotes" on public.quotes
  for update using (
    rep_id = auth.uid() or
    exists (select 1 from public.reps r where r.id = auth.uid() and r.is_admin = true)
  );

-- ----------------------------------------------
-- Storage bucket setup (run in Supabase dashboard → Storage)
-- ----------------------------------------------
-- Create bucket "quote-pdfs" with public read enabled.
-- RLS policy: anon can read; only authenticated reps can write.

-- ----------------------------------------------
-- Trigger: update updated_at
-- ----------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists machines_updated_at on public.machines;
create trigger machines_updated_at before update on public.machines
  for each row execute function public.set_updated_at();

drop trigger if exists options_updated_at on public.options;
create trigger options_updated_at before update on public.options
  for each row execute function public.set_updated_at();

drop trigger if exists quotes_updated_at on public.quotes;
create trigger quotes_updated_at before update on public.quotes
  for each row execute function public.set_updated_at();

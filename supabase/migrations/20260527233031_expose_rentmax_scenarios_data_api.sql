-- Supabase Data API exposure is explicit for new public tables.
-- Keep this table reachable through supabase-js without granting anonymous access.

create table if not exists public.rentmax_scenarios (
  user_id uuid not null references auth.users (id) on delete cascade,
  scenario_id text not null,
  name text not null default 'Untitled report',
  values jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  tags text[] not null default '{}'::text[],
  history jsonb not null default '[]'::jsonb,
  notes text not null default '',
  attachments jsonb not null default '[]'::jsonb,
  timeline jsonb not null default '[]'::jsonb,
  deleted_at timestamptz,
  deleted_by text not null default '',
  org_id text not null default 'org_main',
  primary key (user_id, scenario_id)
);

alter table public.rentmax_scenarios
  add column if not exists user_id uuid references auth.users (id) on delete cascade,
  add column if not exists scenario_id text,
  add column if not exists name text not null default 'Untitled report',
  add column if not exists values jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists tags text[] not null default '{}'::text[],
  add column if not exists history jsonb not null default '[]'::jsonb,
  add column if not exists notes text not null default '',
  add column if not exists attachments jsonb not null default '[]'::jsonb,
  add column if not exists timeline jsonb not null default '[]'::jsonb,
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_by text not null default '',
  add column if not exists org_id text not null default 'org_main';

create unique index if not exists rentmax_scenarios_user_scenario_idx
  on public.rentmax_scenarios (user_id, scenario_id);

create index if not exists rentmax_scenarios_user_created_idx
  on public.rentmax_scenarios (user_id, created_at desc);

create index if not exists rentmax_scenarios_user_org_idx
  on public.rentmax_scenarios (user_id, org_id);

alter table public.rentmax_scenarios enable row level security;

grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on table public.rentmax_scenarios to authenticated;
grant select, insert, update, delete on table public.rentmax_scenarios to service_role;

drop policy if exists "rentmax_scenarios_select_own" on public.rentmax_scenarios;
create policy "rentmax_scenarios_select_own"
  on public.rentmax_scenarios
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "rentmax_scenarios_insert_own" on public.rentmax_scenarios;
create policy "rentmax_scenarios_insert_own"
  on public.rentmax_scenarios
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "rentmax_scenarios_update_own" on public.rentmax_scenarios;
create policy "rentmax_scenarios_update_own"
  on public.rentmax_scenarios
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "rentmax_scenarios_delete_own" on public.rentmax_scenarios;
create policy "rentmax_scenarios_delete_own"
  on public.rentmax_scenarios
  for delete
  to authenticated
  using (auth.uid() = user_id);

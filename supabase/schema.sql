-- ============================================================================
-- LaunchCheck AI — database schema  (v2)
-- Run this in your Supabase project: Dashboard → SQL Editor → New query →
-- paste this whole file → Run.  Safe to re-run: it drops and recreates the
-- app tables (your auth users are never touched).
--
-- IDs are text because the app generates its own ids client-side (e.g. aud_x7k2)
-- so the UI can update instantly before the database round-trip completes.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Drop app tables for a clean (re)install. auth.users is untouched.
drop table if exists public.reports  cascade;
drop table if exists public.utms     cascade;
drop table if exists public.audits   cascade;
drop table if exists public.projects cascade;
drop table if exists public.profiles cascade;

-- ---------- profiles (one row per auth user) ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  company text not null default '',
  role text not null default 'Owner',
  plan text not null default 'free' check (plan in ('free','basic','pro','agency')),
  audits_used_this_month integer not null default 0,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- projects ----------
create table public.projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null default '',
  client_name text not null default '',
  industry text not null default '',
  website text not null default '',
  status text not null default 'active',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- audits (rich object stored in `data` jsonb; hot fields as columns) ----------
create table public.audits (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text references public.projects(id) on delete set null,
  campaign_name text not null default '',
  client_name text not null default '',
  objective text not null default '',
  score integer not null default 0,
  status text not null default 'critical',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- utms ----------
create table public.utms (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text references public.projects(id) on delete set null,
  website_url text not null default '',
  source text not null default '',
  medium text not null default '',
  campaign text not null default '',
  term text not null default '',
  content text not null default '',
  final_url text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- reports ----------
create table public.reports (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  audit_id text references public.audits(id) on delete cascade,
  title text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- Indexes ----------
create index idx_projects_user on public.projects(user_id);
create index idx_audits_user   on public.audits(user_id);
create index idx_audits_project on public.audits(project_id);
create index idx_utms_user     on public.utms(user_id);
create index idx_reports_user  on public.reports(user_id);

-- ============================================================================
-- Auto-create a profile whenever a new auth user signs up.
-- name/company come from the signUp() metadata the app sends.
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, company)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'company', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row Level Security — each user reads/writes only their own rows.
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.audits   enable row level security;
alter table public.utms     enable row level security;
alter table public.reports  enable row level security;

create policy "own profile - select" on public.profiles for select using (auth.uid() = id);
create policy "own profile - update" on public.profiles for update using (auth.uid() = id);
create policy "own profile - insert" on public.profiles for insert with check (auth.uid() = id);

create policy "own projects" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own audits"   on public.audits   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own utms"     on public.utms     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own reports"  on public.reports  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

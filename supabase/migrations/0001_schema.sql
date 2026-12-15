-- 0001_schema.sql
-- Tables, constraints and indexes for the AI Use-Case Tracker.
-- Run this first in the Supabase SQL editor.

-- ---------------------------------------------------------------------------
-- departments: the list shown in the Department dropdown
-- ---------------------------------------------------------------------------
create table public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique
);

-- ---------------------------------------------------------------------------
-- profiles: one row per user, created automatically at sign-up (see 0002)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  department_id uuid references public.departments (id) on delete set null,
  role          text not null default 'employee'
                check (role in ('employee', 'manager')),
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- use_cases: what employees log
-- ---------------------------------------------------------------------------
create table public.use_cases (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null default auth.uid()
                       references public.profiles (id) on delete cascade,
  title                text not null check (length(trim(title)) > 0),
  problem              text not null check (length(trim(problem)) > 0),
  ai_tool              text not null
                       check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id        uuid references public.departments (id) on delete set null,
  hours_saved_per_week numeric not null default 0 check (hours_saved_per_week >= 0),
  status               text not null default 'Idea'
                       check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment      text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index use_cases_user_id_idx       on public.use_cases (user_id);
create index use_cases_department_id_idx on public.use_cases (department_id);
create index use_cases_status_idx        on public.use_cases (status);

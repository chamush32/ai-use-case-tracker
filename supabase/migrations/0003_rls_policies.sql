-- 0003_rls_policies.sql
-- Row Level Security. Run after 0002.
--
-- With RLS turned on, a table returns NOTHING and accepts NOTHING unless a
-- policy allows it. Each policy below opens one specific door.
--   USING       = which existing rows you may see / update / delete
--   WITH CHECK  = what a new or changed row must look like to be saved

alter table public.departments enable row level security;
alter table public.profiles    enable row level security;
alter table public.use_cases   enable row level security;

-- ---------------------------------------------------------------------------
-- departments: every logged-in user can read. Nobody can write from the app.
-- ---------------------------------------------------------------------------
create policy "Logged-in users can read departments"
  on public.departments for select
  to authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- profiles
--   * You can read your own profile; managers can read all (to show author names).
--   * You can update your own profile (name, department). The role is protected
--     by the protect_profile_role trigger.
--   * No insert policy: profiles are created only by the handle_new_user trigger.
--   * No delete policy.
-- ---------------------------------------------------------------------------
create policy "Users can read their own profile, managers read all"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_manager());

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- use_cases
-- ---------------------------------------------------------------------------
create policy "Employees read their own use cases, managers read all"
  on public.use_cases for select
  to authenticated
  using (user_id = auth.uid() or public.is_manager());

create policy "Users create use cases only as themselves"
  on public.use_cases for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users update their own use cases, managers update all"
  on public.use_cases for update
  to authenticated
  using (user_id = auth.uid() or public.is_manager())
  with check (user_id = auth.uid() or public.is_manager());

create policy "Users delete only their own use cases"
  on public.use_cases for delete
  to authenticated
  using (user_id = auth.uid());

-- The anon role (not logged in) gets no policies at all, so it sees nothing.

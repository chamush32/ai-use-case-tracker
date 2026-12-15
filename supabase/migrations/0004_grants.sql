-- 0004_grants.sql
-- Table privileges for logged-in users. Run after 0003.
--
-- Postgres checks access in two layers:
--   1. GRANT  = may this ROLE use this table at all? (table level)
--   2. RLS    = which ROWS of that table may this user see or change? (row level)
-- Newer Supabase projects no longer grant table access to the API roles
-- automatically, so without this file every query fails with
-- "permission denied for table ..." before RLS is even checked.
--
-- We grant only what the app needs, and only to `authenticated` (logged-in users).
-- `anon` (not logged in) gets nothing. RLS then narrows each grant down to rows.

grant usage on schema public to authenticated;

grant select                         on public.departments to authenticated;
grant select, update                 on public.profiles    to authenticated;
grant select, insert, update, delete on public.use_cases   to authenticated;

grant execute on function public.is_manager() to authenticated;

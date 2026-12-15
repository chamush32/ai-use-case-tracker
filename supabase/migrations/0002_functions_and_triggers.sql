-- 0002_functions_and_triggers.sql
-- Helper function and triggers. Run after 0001.
--
-- Why triggers? Row Level Security decides WHICH ROWS a user may touch, but not
-- WHICH COLUMNS. An employee is allowed to update their own use case, so RLS alone
-- would also let them set status = 'In use'. A BEFORE trigger runs on every write
-- and can reject changes to specific columns.
--
-- Note: when auth.uid() is null the write comes from the Supabase dashboard / SQL
-- editor (an admin), not from a logged-in browser user. Those writes are allowed,
-- which is how the manager role is set by hand.

-- ---------------------------------------------------------------------------
-- is_manager(): true when the logged-in user's profile has role 'manager'.
-- SECURITY DEFINER lets it read profiles without being blocked by RLS on
-- profiles (which would otherwise cause infinite recursion in policies).
-- ---------------------------------------------------------------------------
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'manager'
  );
$$;

-- ---------------------------------------------------------------------------
-- handle_new_user(): create a profile for every new sign-up.
-- The role is ALWAYS 'employee'; whatever the browser sends is ignored.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'employee'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- protect_profile_role(): a logged-in user can never change any role.
-- Managers are promoted by hand in the Supabase dashboard (auth.uid() is null).
-- ---------------------------------------------------------------------------
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and new.role is distinct from old.role then
    raise exception 'You are not allowed to change the role';
  end if;
  if auth.uid() is not null and new.id is distinct from old.id then
    raise exception 'You are not allowed to change the profile id';
  end if;
  return new;
end;
$$;

create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------------
-- protect_use_case_review_fields():
--   * On INSERT by an employee: status is forced to 'Idea' and the comment is cleared.
--   * On UPDATE by an employee: changing status or manager_comment is rejected.
--   * On UPDATE by a manager of someone else's use case: only status and
--     manager_comment may change.
--   * Nobody can move a use case to another author.
-- ---------------------------------------------------------------------------
create or replace function public.protect_use_case_review_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  manager boolean := public.is_manager();
begin
  -- Admin writes from the dashboard / SQL editor are not restricted.
  if auth.uid() is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if not manager then
      new.status := 'Idea';
      new.manager_comment := null;
    end if;
    return new;
  end if;

  -- UPDATE
  if new.user_id is distinct from old.user_id then
    raise exception 'You are not allowed to change the author of a use case';
  end if;

  if not manager then
    if new.status is distinct from old.status
       or new.manager_comment is distinct from old.manager_comment then
      raise exception 'Only a manager can change status or manager_comment';
    end if;
  elsif old.user_id <> auth.uid() then
    -- A manager reviewing someone else's use case may change only the review fields.
    if new.title                is distinct from old.title
       or new.problem              is distinct from old.problem
       or new.ai_tool              is distinct from old.ai_tool
       or new.department_id        is distinct from old.department_id
       or new.hours_saved_per_week is distinct from old.hours_saved_per_week
       or new.created_at           is distinct from old.created_at then
      raise exception 'Managers can change only status and manager_comment on other users'' use cases';
    end if;
  end if;

  return new;
end;
$$;

create trigger protect_use_case_review_fields
  before insert or update on public.use_cases
  for each row execute function public.protect_use_case_review_fields();

-- ---------------------------------------------------------------------------
-- set_updated_at(): keep updated_at current on every change.
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger set_use_cases_updated_at
  before update on public.use_cases
  for each row execute function public.set_updated_at();

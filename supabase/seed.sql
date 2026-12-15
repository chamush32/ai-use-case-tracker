-- seed.sql
-- Sample data: 5 departments, 1 demo manager, 5 sample employees, 12 use cases.
-- Run once in the Supabase SQL editor AFTER the three migrations.
--
-- Every sample account can log in. Passwords:
--   Demo manager:      manager@aitracker.demo  /  DemoManager2026!
--   Sample employees:  <name>@aitracker.demo   /  DemoEmployee2026!
--
-- Users are inserted straight into auth.users (the table Supabase Auth uses).
-- The handle_new_user trigger creates their profiles automatically.

-- ---------------------------------------------------------------------------
-- Departments
-- ---------------------------------------------------------------------------
insert into public.departments (id, name) values
  ('d0000000-0000-0000-0000-000000000001', 'Sales'),
  ('d0000000-0000-0000-0000-000000000002', 'Marketing'),
  ('d0000000-0000-0000-0000-000000000003', 'Finance'),
  ('d0000000-0000-0000-0000-000000000004', 'HR'),
  ('d0000000-0000-0000-0000-000000000005', 'IT')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Users (auth.users + auth.identities)
-- ---------------------------------------------------------------------------
with new_users (id, email, full_name, password) as (
  values
    ('a0000000-0000-0000-0000-000000000001'::uuid, 'manager@aitracker.demo', 'Maja Manager',    'DemoManager2026!'),
    ('a0000000-0000-0000-0000-000000000002'::uuid, 'ana@aitracker.demo',     'Ana Petrovska',   'DemoEmployee2026!'),
    ('a0000000-0000-0000-0000-000000000003'::uuid, 'marko@aitracker.demo',   'Marko Stojanov',  'DemoEmployee2026!'),
    ('a0000000-0000-0000-0000-000000000004'::uuid, 'elena@aitracker.demo',   'Elena Trajkova',  'DemoEmployee2026!'),
    ('a0000000-0000-0000-0000-000000000005'::uuid, 'stefan@aitracker.demo',  'Stefan Nikolov',  'DemoEmployee2026!'),
    ('a0000000-0000-0000-0000-000000000006'::uuid, 'ivana@aitracker.demo',   'Ivana Kostova',   'DemoEmployee2026!')
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt(password, extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('full_name', full_name), now(), now(),
  '', '', '', ''
from new_users
on conflict (id) do nothing;

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u
where u.email like '%@aitracker.demo'
  and not exists (select 1 from auth.identities i where i.user_id = u.id);

-- Profiles were created by the trigger; set departments and the manager role.
-- This runs as an admin in the SQL editor, so the role change is allowed.
update public.profiles set department_id = 'd0000000-0000-0000-0000-000000000005', role = 'manager'
  where id = 'a0000000-0000-0000-0000-000000000001';
update public.profiles set department_id = 'd0000000-0000-0000-0000-000000000001' where id = 'a0000000-0000-0000-0000-000000000002';
update public.profiles set department_id = 'd0000000-0000-0000-0000-000000000002' where id = 'a0000000-0000-0000-0000-000000000003';
update public.profiles set department_id = 'd0000000-0000-0000-0000-000000000003' where id = 'a0000000-0000-0000-0000-000000000004';
update public.profiles set department_id = 'd0000000-0000-0000-0000-000000000004' where id = 'a0000000-0000-0000-0000-000000000005';
update public.profiles set department_id = 'd0000000-0000-0000-0000-000000000005' where id = 'a0000000-0000-0000-0000-000000000006';

-- ---------------------------------------------------------------------------
-- Use cases (12, across all 5 departments, all statuses)
-- ---------------------------------------------------------------------------
insert into public.use_cases
  (user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at)
values
  ('a0000000-0000-0000-0000-000000000002', 'Draft follow-up emails after sales calls',
   'Writing a personalised follow-up after every call took 10-15 minutes each.',
   'ChatGPT', 'd0000000-0000-0000-0000-000000000001', 4, 'In use', 'Great result, share the prompt with the team.', now() - interval '20 days'),
  ('a0000000-0000-0000-0000-000000000002', 'Summarise CRM notes before meetings',
   'Reading long CRM history before a client meeting is slow.',
   'Claude', 'd0000000-0000-0000-0000-000000000001', 2, 'Testing', null, now() - interval '12 days'),
  ('a0000000-0000-0000-0000-000000000002', 'Generate proposal first drafts',
   'Proposals start from a blank page every time.',
   'Claude', 'd0000000-0000-0000-0000-000000000001', 3, 'Idea', null, now() - interval '3 days'),
  ('a0000000-0000-0000-0000-000000000003', 'Social media post variations',
   'We need 5-10 variations of each post for A/B testing.',
   'ChatGPT', 'd0000000-0000-0000-0000-000000000002', 3, 'In use', 'Approved. Keep brand guidelines in the prompt.', now() - interval '25 days'),
  ('a0000000-0000-0000-0000-000000000003', 'Blog post outlines from keyword research',
   'Turning keyword lists into article outlines is repetitive.',
   'Gemini', 'd0000000-0000-0000-0000-000000000002', 2.5, 'In use', null, now() - interval '18 days'),
  ('a0000000-0000-0000-0000-000000000003', 'Auto-generate product images',
   'Stock photos are expensive and generic.',
   'Other', 'd0000000-0000-0000-0000-000000000002', 1, 'Rejected', 'Licensing of generated images is unclear for now.', now() - interval '9 days'),
  ('a0000000-0000-0000-0000-000000000004', 'Explain variances in monthly reports',
   'Writing commentary for each budget variance takes most of a day.',
   'Copilot', 'd0000000-0000-0000-0000-000000000003', 5, 'In use', 'Check numbers manually before sending.', now() - interval '30 days'),
  ('a0000000-0000-0000-0000-000000000004', 'Excel formula helper',
   'Complex lookups and pivot formulas take long to get right.',
   'Copilot', 'd0000000-0000-0000-0000-000000000003', 1.5, 'Testing', null, now() - interval '7 days'),
  ('a0000000-0000-0000-0000-000000000005', 'Write job descriptions',
   'Each new job ad is written from scratch.',
   'ChatGPT', 'd0000000-0000-0000-0000-000000000004', 2, 'In use', null, now() - interval '22 days'),
  ('a0000000-0000-0000-0000-000000000005', 'Screen CVs against requirements',
   'Reading 100+ CVs for one position takes days.',
   'Claude', 'd0000000-0000-0000-0000-000000000004', 6, 'Rejected', 'Privacy and bias risk. Not for now.', now() - interval '15 days'),
  ('a0000000-0000-0000-0000-000000000006', 'Code review assistant',
   'Pull requests wait days for a first review.',
   'Claude', 'd0000000-0000-0000-0000-000000000005', 4, 'In use', 'Works well with our CLAUDE.md.', now() - interval '28 days'),
  ('a0000000-0000-0000-0000-000000000006', 'Answer helpdesk tickets',
   'Many tickets ask the same password and VPN questions.',
   'Gemini', 'd0000000-0000-0000-0000-000000000005', 3, 'Idea', null, now() - interval '2 days');

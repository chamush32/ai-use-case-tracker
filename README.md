# AI Use-Case Tracker

Employees log the ways they use AI at work; a manager reviews them and sees how many hours
per week AI saves the company, by tool and by department.

**Stack:** Vite + React, Tailwind CSS, Supabase (Postgres, Auth, Row Level Security), Netlify.

## Run locally

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev            # http://localhost:5173
```

## Set up the database

In the Supabase dashboard, open **SQL Editor** and run these files in order:

1. `supabase/migrations/0001_schema.sql`
2. `supabase/migrations/0002_functions_and_triggers.sql`
3. `supabase/migrations/0003_rls_policies.sql`
4. `supabase/migrations/0004_grants.sql` (table privileges for logged-in users)
5. `supabase/seed.sql` (sample data and the demo manager account)

Demo manager: `manager@aitracker.demo` / `DemoManager2026!`

## Security model

- RLS is on for every table. Employees read, create, edit and delete only their own use cases.
- Managers read all use cases and change only `status` and `manager_comment` on others' rows.
- Triggers block employees from changing `status`, `manager_comment` or any `role`.
- New profiles are always `employee`. The manager role is set by hand in Supabase.
- The frontend uses only the anon (publishable) key.

## Deploy

Netlify builds `npm run build` and publishes `dist/`. Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in Netlify's environment variables. `public/_redirects` makes page
refreshes work.

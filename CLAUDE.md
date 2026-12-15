# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this project is

**AI Use-Case Tracker**: a web app where employees log the ways they use AI at work and a
manager reviews them. The dashboard shows how many hours per week AI saves the company, by
tool and by department. Homework project for the AI Implementers Academy.

## Stack

- **Frontend:** Vite + React 19 (JavaScript, no TypeScript), React Router 7, Tailwind CSS 4
- **Backend:** Supabase (Postgres database, Auth with email + password, Row Level Security)
- **Client library:** `@supabase/supabase-js`, using only the anon (publishable) key
- **Hosting:** Netlify, auto-deploys every merge into `main`

## Commands

```bash
npm install          # install dependencies
cp .env.example .env # then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev          # start the dev server on http://localhost:5173
npm run build        # production build into dist/ (Netlify runs this)
npm run preview      # serve the production build locally
npm run lint         # lint with oxlint
```

## Folder structure

```
.claude/skills/        Custom Claude Code skills for this project
public/_redirects      Netlify SPA rule: /* /index.html 200 (do not remove)
src/
  main.jsx             Entry point, wraps the app in the router and AuthProvider
  App.jsx              Route table
  lib/supabase.js      The single Supabase client
  lib/constants.js     AI_TOOLS, STATUSES, demo manager login, GitHub URL
  lib/dashboardStats.js  Pure functions that compute dashboard numbers
  hooks/useDepartments.js  Loads the department list
  context/AuthContext.jsx  Session + profile (full_name, role, department) for the logged-in user
  components/          Reusable UI pieces (Layout, Footer, ProtectedRoute, UseCaseForm,
                       StatusBadge, ReviewRow, StatCard, StatTable, ui.js class names)
  pages/               One file per route: Login, Signup, MyUseCases, NewUseCase,
                       EditUseCase, Review (manager), Dashboard (manager)
supabase/
  migrations/          SQL for tables, triggers and RLS policies, run in order
  seed.sql             Sample departments, users and use cases for the dashboard
```

## Routes

- `/login`, `/signup`: public
- `/my-use-cases`, `/use-cases/new`, `/use-cases/:id/edit`: any logged-in user
- `/review`, `/dashboard`: managers only (`<ProtectedRoute managerOnly>`)

## Custom skills

- `new-dashboard-card`: add a metric to the dashboard (calculation in `dashboardStats.js`,
  display with `StatCard` / `StatTable`, verify with SQL)

## Database tables

Names are fixed by the course spec. Do not rename them.

- `departments` (id, name)
- `profiles` (id → auth.users, full_name, department_id, role `employee`|`manager`, created_at)
- `use_cases` (id, user_id → profiles, title, problem, ai_tool, department_id,
  hours_saved_per_week, status, manager_comment, created_at, updated_at)

Allowed values:
- `ai_tool`: ChatGPT, Claude, Copilot, Gemini, Other
- `status`: Idea, Testing, In use, Rejected (default Idea)

Helper function: `public.is_manager()` returns true when the current user's profile role is
`manager`. Use it inside RLS policies.

## Rules Claude Code must follow

1. **Security lives in the database.** Every new table gets RLS turned on, explicit
   GRANTs for the `authenticated` role (see 0004_grants.sql), and explicit
   policies. Never rely on hiding a button as protection.
2. **Never use the service_role key** in the frontend, the repo, or Netlify. Only
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are allowed in the frontend.
3. **Never commit `.env`.** When a new env variable is added, add its name (no value) to
   `.env.example`.
4. **Every schema change is a new migration file** in `supabase/migrations/`, named
   `NNNN_short_description.sql` with the next number. Never edit a migration that has
   already been run; write a new one.
5. Employees must never be able to change `status`, `manager_comment` or their own `role`.
   This is enforced by triggers (`protect_use_case_review_fields`, `protect_profile_role`).
6. Keep allowed lists (AI tools, statuses) in `src/lib/constants.js` and in the matching
   database `check` constraint. Change both together.
7. Use the shared client from `src/lib/supabase.js`. Do not create another client.
8. Git: `main` must always build. Each feature goes on its own branch
   (`feature/<name>`) and is merged into `main` through a pull request. Commit messages say
   what changed.
9. Run `npm run build` before committing to make sure the app still builds.
10. Update this file when the stack, structure, tables or commands change.

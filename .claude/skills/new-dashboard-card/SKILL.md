---
name: new-dashboard-card
description: Add a new number, card or table to the manager dashboard following this project's conventions. Use when asked to add a metric, KPI, stat, count or breakdown to the dashboard.
---

# Add a dashboard card

The manager dashboard (`src/pages/Dashboard.jsx`) shows numbers computed from the
`use_cases` rows the manager can read. Every metric follows the same three-layer pattern,
so new metrics stay consistent and testable.

## Conventions

- **Calculation** lives in `src/lib/dashboardStats.js` as a *pure function* that takes the
  array of use cases (and departments if needed) and returns a number or an array of
  `{ label, value }` rows. No Supabase calls and no React in this file.
- **Hours saved** metrics count only use cases with status `In use` (use the
  `inUse()` helper). Counts of use cases include every status unless the name says otherwise.
- **Display** uses the existing components only:
  - `StatCard` for a single number (`title`, `value`, optional `hint`)
  - `StatTable` for a breakdown (`title`, `rows`, `valueLabel`, optional `format`)
- Round hours with `formatHours()`; never show long decimals.
- Labels are short and say what is counted, e.g. "Hours saved / week (In use)".
- Lists of allowed values (statuses, AI tools) come from `src/lib/constants.js`, never
  hard-coded in the dashboard.
- Do not add a new database query for a metric that can be computed from the rows the
  dashboard already loads. If a new query is truly needed, it must work under the existing
  RLS policies (managers can read all `use_cases`, `profiles` and `departments`).

## Steps

1. **Define the metric in one sentence**, including which statuses it counts. Ask the user
   if that is unclear.
2. **Add a pure function** to `src/lib/dashboardStats.js` and export it. Example:
   ```js
   export function averageHoursPerUseCase(useCases) {
     const rows = inUse(useCases)
     return rows.length ? sumHours(rows) / rows.length : 0
   }
   ```
3. **Render it** in `src/pages/Dashboard.jsx`: compute it inside the existing `useMemo`
   block, then add a `StatCard` to the top grid or a `StatTable` to the breakdown grid.
4. **Check the number against the database.** Write the equivalent SQL and run it in the
   Supabase SQL editor (or compute it by hand from `supabase/seed.sql`). The dashboard and
   the SQL must agree. Example:
   ```sql
   select avg(hours_saved_per_week) from use_cases where status = 'In use';
   ```
5. Run `npm run lint` and `npm run build`.
6. Commit on the current feature branch with a message like
   `Add <metric> card to dashboard`.
7. If the metric introduces a new idea (for example a new status), update `CLAUDE.md`.

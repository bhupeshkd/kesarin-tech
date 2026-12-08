# Kesarin Admin Dashboard — Supabase setup

The `/admin` dashboard is powered by Supabase Auth + Postgres. Follow these
steps once; after that, all site content is managed from `/admin` with no code
edits.

## 1. Create the schema

1. Open your Supabase project.
2. Go to **SQL Editor → New query**.
3. Paste the entire contents of [`schema.sql`](./schema.sql) and click **Run**.

This creates six tables with Row Level Security enabled on every table:

| Table            | Public (anon) access            | Admin (authenticated) access |
| ---------------- | ------------------------------- | ---------------------------- |
| `site_settings`  | SELECT                          | full CRUD                    |
| `services`       | SELECT active rows              | full CRUD                    |
| `process_steps`  | SELECT                          | full CRUD                    |
| `case_studies`   | SELECT published rows           | full CRUD                    |
| `tech_stack`     | SELECT visible rows             | full CRUD                    |
| `leads`          | INSERT only (public form)       | SELECT / UPDATE / DELETE     |

Seed rows mirroring the current homepage content are inserted automatically,
so the site looks identical until you change something in `/admin`. The script
is safe to re-run (policies are dropped/recreated; seeds use conflict guards).

## 2. Create your admin user

1. Go to **Authentication → Users → Add user**.
2. Enter your admin email (e.g. `bhupeshh.deww@gmail.com` or
   `hello@kesarintech.com`) and a strong password. Confirm the user.
3. Recommended: **Authentication → Providers → Email** → turn OFF
   "Allow new users to sign up" so only you can ever hold an account.

## 3. Configure environment variables

Copy [`.env.example`](../.env.example) to `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Get both values from **Project Settings → API**. Restart `npm run dev` after
changing `.env.local`.

## 4. Sign in

Open `/admin/login`, sign in with the user from step 2, and you land on the
dashboard. Unauthenticated visits to any `/admin/*` route redirect to login.

## How it fits together

- `lib/supabase/server.ts` — cookie-based SSR client (admin) + anon client
  (public reads, keeps the homepage static/ISR).
- `lib/supabase/client.ts` — browser client for the login form + public
  lead inserts.
- `proxy.ts` (project root) — Next.js 16 Proxy that refreshes the session
  and guards `/admin/*`.
- `lib/admin/actions.ts` — Server Actions for all CRUD; each re-checks the
  session, then calls `revalidatePath("/")` so the homepage updates instantly.
- `lib/site-data.ts` — public data layer with hard-coded fallbacks, so the
  site renders correctly even before Supabase is configured.

## Troubleshooting

- **Login says "Invalid login credentials"** — the user doesn't exist yet
  (step 2) or email confirmation is pending. Create/confirm the user in
  Authentication → Users.
- **Homepage doesn't change after editing in /admin** — make sure the admin
  save succeeded (green confirmation), then hard-refresh. Every action calls
  `revalidatePath("/")`; the 60s ISR window is only a safety net.
- **Form submissions fail** — check the browser console for a Supabase error
  and confirm the `leads` INSERT policy exists (re-run `schema.sql`).
- **"Supabase is not configured" on /admin/login** — `.env.local` is missing
  the two `NEXT_PUBLIC_*` values, or the dev server wasn't restarted.

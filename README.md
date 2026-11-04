# DevJourney 365

A personal developer-learning dashboard for a 365-day curriculum (Nov 4, 2026 – Nov 3, 2027): JavaScript foundations through full-stack engineering, AI engineering, AI agents, and a startup MVP build. Every page reads and writes real data — there is no mock data path in production code.

**Stack:** Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui (Radix) · Supabase (Postgres + Auth + Row Level Security) · Recharts · React Hook Form + Zod.

## Prerequisites

- Node.js 20+ and npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running) — the Supabase CLI uses it to run Postgres, Auth, and Storage locally
- The Supabase CLI (`npx supabase ...` — no separate install needed; this repo calls it via `npx`)

## Setup

```bash
npm install
cp .env.local.example .env.local   # already points at the local Supabase stack by default
npx supabase start                 # starts local Postgres + Auth + Storage in Docker
```

`supabase start` prints an `anon key` and `service_role key` — paste those into `.env.local` as `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. `NEXT_PUBLIC_SUPABASE_URL` for local dev is `http://127.0.0.1:54321` and needs no change.

Apply the schema and curriculum content:

```bash
npx supabase db reset       # runs every migration in supabase/migrations/ and supabase/seed.sql
npm run db:seed             # loads the 365-day curriculum from curriculum/phases/*.json into the database
```

`supabase/seed.sql` also creates one demo account so the app has something to sign in with on a fresh machine:

```
email:    demo@devjourney365.local
password: devjourney365
```

Its learning data starts empty on purpose — day 1 of a real 365-day program has nothing completed yet, so every "no data" state in the UI is the genuine one, not a placeholder.

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign in with the demo account (or create your own via Sign Up), and go.

### Pointing at a hosted Supabase project instead

Create a project at [supabase.com](https://supabase.com), copy its URL/anon key/service-role key into `.env.local`, then run `npx supabase link` and `npx supabase db push` to apply the same migrations, followed by `npm run db:seed`. No application code changes are needed — every data access path already goes through session-scoped Supabase clients and Row Level Security, local or hosted.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run db:seed` | Validate and load `curriculum/phases/*.json` into `curriculum_phases`/`curriculum_weeks`/`curriculum_days` |
| `npm run curriculum:validate` | Validate curriculum JSON against the Zod schema without seeding |
| `npm run test:e2e` | Run the end-to-end test suite (see below) |

## How the data model works

- **Reference data** (`curriculum_phases`, `curriculum_days`, the skills catalog, the LinkedIn content plan) is seeded once from JSON in `curriculum/` and `src/config/` — it's the same for every user and isn't user-editable.
- **Everything else** (`daily_progress`, `assignment_submissions`, `weekly_reviews`, `projects`, `github_repos`, `learning_journal`, `skill_progress`, …) is scoped to `auth.uid()` via Postgres Row Level Security. A signed-in user can only ever read or write their own rows — this is enforced at the database level, not just hidden in the UI.
- Every Server Action and data-loading function uses a session-scoped Supabase client (`src/lib/supabase/server.ts`), never the service-role/admin client, so RLS is the real security boundary.

## Known scope gap

**Coding Challenges** (`/challenges`) is intentionally left as a lightweight stub pointing at the Assignments system. The master spec listed it as a separate section, but its purpose (short, standalone problem-solving practice) heavily overlaps with the Assignments + Strict Mentor grading system that's fully built out. Rather than build a second, parallel submission-and-grading pipeline for marginal benefit, this was called out and deferred during the build rather than silently left unfinished.

## Testing

End-to-end tests live in `e2e/` and run against a real local Supabase instance and the demo account — no mocked network layer. They cover:

- Auth: route protection redirects signed-out visitors to `/login`; sign-in/sign-out works and re-locks protected routes afterward.
- Navigation: all 13 sidebar sections load their real page (no 4xx/5xx, no error boundary, correct heading).
- Daily Learning: toggling a task checkbox persists across a reload (and the test reverts its own change afterward).
- Responsive layout: the sidebar is a fixed column on desktop and a hamburger-triggered sheet on mobile, and the mobile nav sheet actually navigates.

```bash
npx supabase start   # if not already running
npm run test:e2e
```

Tests run against your system's installed Microsoft Edge (via Playwright's `msedge` channel) rather than a separately downloaded browser binary, so there's nothing extra to install.

## Deployment

The app is a standard Next.js app — deploy to [Vercel](https://vercel.com) (or any Node host) and set the three Supabase env vars from a hosted project in the host's environment settings. No code changes are required to move from local to hosted Supabase.

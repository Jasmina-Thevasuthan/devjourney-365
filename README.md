# DevJourney 365

A personal developer-learning dashboard for a 365-day curriculum (Nov 28, 2026 – Nov 27, 2027): JavaScript foundations through full-stack engineering, AI engineering, AI agents, and a startup MVP build. Every page reads and writes real data — there is no mock data path in production code.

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

Apply the schema and curriculum content (first-time setup only):

```bash
npx supabase db reset       # runs every migration in supabase/migrations/ and supabase/seed.sql
npm run db:seed             # loads the 365-day curriculum from curriculum/phases/*.json into the database
```

> **Warning:** `npx supabase db reset` deletes everything in the local database — your progress, notes, reviews and submissions included. Only run it on a fresh machine. On an existing setup, `npx supabase start` keeps your data, and `npx supabase migration up` applies new migrations without wiping anything.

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

## How the app is organised

Four sections, built so the daily update takes 5–10 minutes:

- **Today** (`/`, any day via `/?day=N`): the day's topic, objectives, resources, checklist, coding exercises and assignment, then "What did I learn?", "What was difficult?", confidence 1–5 and **Complete Day** (enabled once every checklist item is ticked). Everything saves as you go, with a visible "Saved" or the real error. The study timer is optional and only records real elapsed time.
- **Roadmap** (`/roadmap`): all 12 phases → weeks → days, with completed / today / upcoming markers, topic search, and a full-lesson panel with previous/next.
- **Progress** (`/progress`): stats and streak, this week's 5-question review, the weekly assignment with AI mentor grading, this week's LinkedIn draft, searchable daily notes, and projects / skills / GitHub. The full pages (Weekly Reviews, Assignments, LinkedIn Studio, Projects, Skills, Learning Journal, GitHub Portfolio, Analytics) are linked from here and work as before.
- **Settings** (`/settings`): account, password, start date, daily target, theme, sign out.

Old URLs still work: `/daily` forwards to Today and `/challenges` to Today.

## AI mentor (optional)

Weekly assignments on the Progress page are graded by an AI mentor using the Claude API (`claude-opus-5-5`, via the official `@anthropic-ai/sdk`). The mentor opens your GitHub/demo links with Claude's web fetch tool, checks each completion criterion, and returns a score, feedback and — below 70 — concrete revision tasks. If it can't see your work it says so and records no score. To turn it on, add `ANTHROPIC_API_KEY` to `.env.local` and restart. Each grading is one API request and is billed to that key. Tests never call the real mentor.

## How the data model works

- **Reference data** (`curriculum_phases`, `curriculum_days`, the skills catalog, the LinkedIn content plan) is seeded once from JSON in `curriculum/` and `src/config/` — it's the same for every user and isn't user-editable.
- **Everything else** (`daily_progress`, `assignment_submissions`, `weekly_reviews`, `projects`, `github_repos`, `learning_journal`, `skill_progress`, …) is scoped to `auth.uid()` via Postgres Row Level Security. A signed-in user can only ever read or write their own rows — this is enforced at the database level, not just hidden in the UI.
- Every Server Action and data-loading function uses a session-scoped Supabase client (`src/lib/supabase/server.ts`), never the service-role/admin client, so RLS is the real security boundary.

## Testing

End-to-end tests live in `e2e/` and run against a real local Supabase instance and the demo account — no mocked network layer. They cover:

- Auth: route protection redirects signed-out visitors to `/login`; sign-in/sign-out works and re-locks protected routes afterward.
- Navigation: the sidebar shows exactly four sections (Today, Roadmap, Progress, Settings); every existing page still loads its real page (no 4xx/5xx, no error boundary, correct heading) and is linked from Progress; `/challenges` forwards to Today.
- Today: opens on the current day; checklist ticks, notes and confidence survive a reload; Complete Day stays disabled until every item is ticked, then completes and can be reopened. Data-changing tests use Day 365 and undo their changes.
- Roadmap: 12 phases without listing all 365 days; phase → week → day → full lesson with previous/next; search by topic and day number.
- Progress: every section renders; a weekly review answer survives a reload; the LinkedIn draft builds from real data; submitting without an API key reports the mentor isn't set up and records no grade (skipped when a key is configured, so tests never spend money).
- Settings: profile changes save and show on Today; password-change validation.
- Security: signed in as the demo user via the Supabase REST API (anon key + user session), every private table returns only that user's rows, and updates/inserts aimed at other users are blocked by Row Level Security.
- Responsive layout: the sidebar is a fixed column on desktop and a hamburger-triggered sheet on mobile, and the mobile nav sheet actually navigates.

```bash
npx supabase start   # if not already running
npm run test:e2e
```

Tests run against your system's installed Microsoft Edge (via Playwright's `msedge` channel) rather than a separately downloaded browser binary, so there's nothing extra to install.

## Deployment

The app is a standard Next.js app — deploy to [Vercel](https://vercel.com) (or any Node host) and set the three Supabase env vars from a hosted project in the host's environment settings. No code changes are required to move from local to hosted Supabase.

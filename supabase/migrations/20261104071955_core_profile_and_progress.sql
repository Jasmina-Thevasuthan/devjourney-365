-- Core tables needed to power the dashboard overview (Stage 3).
-- Curriculum tables (curriculum_phases/weeks/days) land in Stage 4; day_number here
-- is a plain validated integer until that migration adds the FK.

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- One row per authenticated learner.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner',
  start_date date not null default '2026-11-04',
  daily_target_minutes integer not null default 180 check (daily_target_minutes > 0),
  weekly_target_minutes integer not null default 1260 check (weekly_target_minutes > 0),
  timezone text not null default 'Asia/Colombo',
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users manage their own profile"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Per-user, per-day record of actual recorded progress against the 365-day plan.
create table public.daily_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day_number integer not null check (day_number between 1 and 365),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  actual_minutes integer not null default 0 check (actual_minutes >= 0),
  confidence_rating smallint check (confidence_rating between 1 and 5),
  notes text,
  blockers text,
  github_url text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day_number)
);

create trigger daily_progress_set_updated_at
  before update on public.daily_progress
  for each row execute function public.set_updated_at();

create index daily_progress_user_day_idx on public.daily_progress (user_id, day_number);

alter table public.daily_progress enable row level security;

create policy "Users manage their own daily progress"
  on public.daily_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Individual timer start/stop records; sums roll up into daily_progress.actual_minutes.
create table public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day_number integer not null check (day_number between 1 and 365),
  started_at timestamptz not null,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  constraint learning_sessions_ended_after_started check (ended_at is null or ended_at >= started_at)
);

create index learning_sessions_user_day_idx on public.learning_sessions (user_id, day_number);

alter table public.learning_sessions enable row level security;

create policy "Users manage their own learning sessions"
  on public.learning_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

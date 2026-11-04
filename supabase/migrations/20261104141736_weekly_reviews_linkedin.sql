-- Stage 7: Weekly Reviews + LinkedIn Studio.
-- Week metadata (which days belong to which week) is computed in code (getWeekNumber /
-- getWeekDayRange in curriculum/schema.ts), same reasoning as Stage 4 — no need for a
-- weeks table. The 52-week LinkedIn content strategy (suggested titles/angles/hashtags) is
-- static reference data, stored in src/config/linkedin-content-plan.ts rather than a table.

create table public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_number smallint not null check (week_number between 1 and 52),
  learned text,
  built text,
  difficult text,
  solved_independently text,
  ai_helped_with text,
  copied_without_understanding text,
  to_revise text,
  next_week_goals text,
  locked boolean not null default false,
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_number)
);

create trigger weekly_reviews_set_updated_at
  before update on public.weekly_reviews
  for each row execute function public.set_updated_at();

alter table public.weekly_reviews enable row level security;

create policy "Users manage their own weekly reviews"
  on public.weekly_reviews
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.linkedin_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_number smallint not null check (week_number between 1 and 52),
  status text not null default 'idea' check (status in ('idea', 'draft', 'ready_to_publish', 'published')),
  draft_content text,
  image_paths jsonb not null default '[]'::jsonb,
  published_url text,
  published_at timestamptz,
  engagement_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_number)
);

create trigger linkedin_posts_set_updated_at
  before update on public.linkedin_posts
  for each row execute function public.set_updated_at();

alter table public.linkedin_posts enable row level security;

create policy "Users manage their own LinkedIn posts"
  on public.linkedin_posts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

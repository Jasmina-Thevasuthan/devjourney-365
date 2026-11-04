-- Stage 8: Projects, Skills, and Learning Journal.
-- Tasks/milestones live as jsonb arrays on projects (one owner, no cross-user querying need —
-- same reasoning as daily_progress's task checklists). The skills catalog itself is static
-- reference data (src/config/skills-catalog.ts), same pattern as phases/LinkedIn content.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text,
  problem_statement text,
  target_users text,
  features jsonb not null default '[]'::jsonb,
  tech_stack jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  milestones jsonb not null default '[]'::jsonb,
  github_url text,
  demo_url text,
  screenshot_paths jsonb not null default '[]'::jsonb,
  status text not null default 'idea'
    check (status in ('idea', 'planning', 'design', 'development', 'testing', 'deployment', 'completed')),
  linked_day_number smallint check (linked_day_number between 1 and 365),
  start_date date,
  target_completion_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create index projects_user_idx on public.projects (user_id);

alter table public.projects enable row level security;

create policy "Users manage their own projects"
  on public.projects
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.skill_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill_key text not null,
  level text not null default 'not_started'
    check (level in ('not_started', 'learning', 'practicing', 'competent', 'proficient', 'mastered')),
  evidence_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, skill_key)
);

create trigger skill_progress_set_updated_at
  before update on public.skill_progress
  for each row execute function public.set_updated_at();

alter table public.skill_progress enable row level security;

create policy "Users manage their own skill progress"
  on public.skill_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.learning_journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day_number smallint not null check (day_number between 1 and 365),
  key_concepts text,
  challenges text,
  mistakes text,
  solutions text,
  ai_assistance text,
  independent_work text,
  confidence_score smallint check (confidence_score between 1 and 5),
  tomorrow_plan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day_number)
);

create trigger learning_journal_set_updated_at
  before update on public.learning_journal
  for each row execute function public.set_updated_at();

create index learning_journal_user_day_idx on public.learning_journal (user_id, day_number);

alter table public.learning_journal enable row level security;

create policy "Users manage their own journal entries"
  on public.learning_journal
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

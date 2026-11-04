-- Curriculum reference content (Stage 4). Global, not user-owned: one row per day of the
-- 365-day program. Phase metadata (number, title, day ranges) lives in src/config/phases.ts
-- since it is small, static, and already used throughout the app — no need to duplicate it
-- here. Week numbers are a pure function of day_number (ceil(day_number / 7)), computed in
-- code rather than stored, since a week can span two phases (phase lengths aren't multiples
-- of 7) and storing it would just be a derived, possibly-stale copy.

create table public.curriculum_days (
  day_number smallint primary key check (day_number between 1 and 365),
  phase_number smallint not null check (phase_number between 1 and 12),
  day_type text not null check (day_type in ('learning', 'practice', 'project', 'review', 'assessment')),
  topic text not null,
  subtopic text,
  objectives jsonb not null default '[]'::jsonb,
  concepts jsonb not null default '[]'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  exercises jsonb not null default '[]'::jsonb,
  assignment_title text not null,
  assignment_description text not null,
  deliverable text not null,
  estimated_minutes integer not null check (estimated_minutes > 0),
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  prerequisites jsonb not null default '[]'::jsonb,
  resources jsonb not null default '[]'::jsonb,
  completion_criteria jsonb not null default '[]'::jsonb,
  self_assessment_questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger curriculum_days_set_updated_at
  before update on public.curriculum_days
  for each row execute function public.set_updated_at();

alter table public.curriculum_days enable row level security;

-- Reference content: any authenticated user can read it; only the service role (seed
-- script) can write it.
create policy "Authenticated users can read curriculum days"
  on public.curriculum_days
  for select
  to authenticated
  using (true);

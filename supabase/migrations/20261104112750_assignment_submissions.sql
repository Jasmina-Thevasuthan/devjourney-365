-- Stage 6: Assignment submission + grading workflow.
-- No separate "assignments" catalog table: curriculum_days already holds the assignment
-- title/description/deliverable/completion criteria for every day (same reasoning as
-- Stage 4's simplification — don't duplicate reference content that already exists).
-- Category is computed from day_type/phase/topic in application code rather than stored,
-- since retrofitting a category field onto all 365 already-authored day records isn't
-- worth it for a value that's fully derivable.

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day_number smallint not null check (day_number between 1 and 365),
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'submitted', 'needs_revision', 'passed')),
  github_url text,
  demo_url text,
  screenshot_paths jsonb not null default '[]'::jsonb,
  submission_notes text,
  score smallint check (score between 0 and 100),
  feedback text,
  submitted_at timestamptz,
  graded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day_number)
);

create trigger assignment_submissions_set_updated_at
  before update on public.assignment_submissions
  for each row execute function public.set_updated_at();

create index assignment_submissions_user_day_idx on public.assignment_submissions (user_id, day_number);

alter table public.assignment_submissions enable row level security;

create policy "Users manage their own assignment submissions"
  on public.assignment_submissions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

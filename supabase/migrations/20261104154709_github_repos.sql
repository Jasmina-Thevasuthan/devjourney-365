-- Stage 10: GitHub Portfolio (manual tracking, per the master spec — API integration is an
-- explicitly optional future enhancement, not built here).

create table public.github_repos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  repo_name text not null,
  description text,
  linked_project_id uuid references public.projects (id) on delete set null,
  repo_url text,
  branch text,
  commit_url text,
  pr_url text,
  readme_complete boolean not null default false,
  tests_complete boolean not null default false,
  deployment_url text,
  screenshot_paths jsonb not null default '[]'::jsonb,
  status text not null default 'in_progress' check (status in ('in_progress', 'complete', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger github_repos_set_updated_at
  before update on public.github_repos
  for each row execute function public.set_updated_at();

create index github_repos_user_idx on public.github_repos (user_id);

alter table public.github_repos enable row level security;

create policy "Users manage their own github repos"
  on public.github_repos
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Stage 5: Daily Learning page additions.
-- Per-task/exercise checklist state is stored as an array of completed indices against the
-- curriculum day's tasks/exercises arrays, rather than a separate normalized table — there is
-- exactly one owner (the user working through their own day) and no need to query across users,
-- so the extra join would add complexity without benefit.

alter table public.daily_progress
  add column completed_task_indices jsonb not null default '[]'::jsonb,
  add column completed_exercise_indices jsonb not null default '[]'::jsonb,
  add column screenshot_paths jsonb not null default '[]'::jsonb;

-- Public bucket: these are screenshots of the learner's own practice code, not sensitive,
-- and a public bucket avoids the complexity of signed-URL generation/expiry for a personal
-- learning tool. Writes are still scoped per-user by folder via the policies below.
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', true)
on conflict (id) do nothing;

create policy "Users manage their own screenshot folder"
  on storage.objects
  for all
  to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Anyone can view screenshots"
  on storage.objects
  for select
  to public
  using (bucket_id = 'screenshots');

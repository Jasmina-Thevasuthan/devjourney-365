-- Stage 9: every table with a user_id column references profiles(id), not auth.users(id)
-- directly, so a new auth signup needs a matching profiles row before any other insert can
-- succeed. This trigger creates one automatically, using the program's actual default
-- start date/targets rather than leaving the new learner to configure everything by hand
-- before they can use the app.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Learner'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

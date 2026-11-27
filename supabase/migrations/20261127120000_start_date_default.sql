-- The program now starts on 2026-11-28. Only changes the default for newly created profiles;
-- existing rows are untouched (non-destructive).
alter table public.profiles alter column start_date set default '2026-11-28';

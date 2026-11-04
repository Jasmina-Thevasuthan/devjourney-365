-- The master spec lists "Notes" as a field distinct from "Key concepts" — missed on the
-- first pass of the previous migration.
alter table public.learning_journal add column notes text;

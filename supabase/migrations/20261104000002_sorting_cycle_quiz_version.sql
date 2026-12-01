-- Phase 7: bind each sorting cycle to an immutable in-app quiz version id.

alter table public.sorting_cycles
  add column if not exists quiz_version_id text;

update public.sorting_cycles
set quiz_version_id = '2026-v1'
where quiz_version_id is null or quiz_version_id = '';

alter table public.sorting_cycles
  alter column quiz_version_id set default '2026-v1';

alter table public.sorting_cycles
  alter column quiz_version_id set not null;

-- Retire quiz 2026-v1: new cycles default to 2026-v2.
-- Existing cycles and submissions keep their recorded quiz_version_id
-- (history is preserved). The app refuses to run or reopen a cycle whose
-- version is no longer in the build, so open a new cycle in /sorting/admin
-- after deploying.

alter table public.sorting_cycles
  alter column quiz_version_id set default '2026-v2';

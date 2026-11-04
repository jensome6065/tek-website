-- E-board allowlist for sorting admin + ceremony (Phase 4).
-- After applying, insert authorized emails, e.g.:
--   insert into public.sorting_admins (email) values ('you@umass.edu');

create table if not exists public.sorting_admins (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now(),
  constraint sorting_admins_email_lower check (email = lower(email))
);

create unique index if not exists sorting_admins_email_uidx
  on public.sorting_admins (email);

alter table public.sorting_admins enable row level security;

-- No public policies. Server checks allowlist with the service role key.

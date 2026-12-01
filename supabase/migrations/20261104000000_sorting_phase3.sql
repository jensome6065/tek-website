-- House sorting Phase 3 schema (Quiz Version 1 persistence).
-- Apply in the Supabase SQL editor or via CLI.
-- Quiz wording/weights live in app code (2026-v1); DB stores submissions only.

create extension if not exists "pgcrypto";

create table if not exists public.sorting_cycles (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  status text not null
    check (status in ('draft', 'open', 'closed', 'revealed')),
  opened_at timestamptz,
  closed_at timestamptz,
  revealed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists sorting_cycles_one_open
  on public.sorting_cycles ((status))
  where status = 'open';

create table if not exists public.sorting_submissions (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.sorting_cycles (id) on delete restrict,
  quiz_version_id text not null,
  name text not null,
  email text not null,
  created_at timestamptz not null default now(),
  constraint sorting_submissions_email_lower check (email = lower(email))
);

create unique index if not exists sorting_submissions_cycle_email_uidx
  on public.sorting_submissions (cycle_id, email);

create table if not exists public.sorting_submission_answers (
  submission_id uuid not null
    references public.sorting_submissions (id) on delete cascade,
  question_id text not null,
  answer_option_id text not null,
  primary key (submission_id, question_id)
);

create table if not exists public.sorting_house_assignments (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique
    references public.sorting_submissions (id) on delete cascade,
  house text
    check (
      house is null
      or house in ('analysts', 'diplomats', 'sentinels', 'explorers')
    ),
  tied_houses text[] not null default '{}',
  totals jsonb not null,
  status text not null
    check (status in ('provisional', 'needs_review', 'final')),
  revealed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint sorting_house_assignments_outcome_check check (
    (
      status = 'needs_review'
      and house is null
      and cardinality(tied_houses) >= 2
    )
    or (
      status in ('provisional', 'final')
      and house is not null
      and cardinality(tied_houses) = 0
    )
  )
);

create index if not exists sorting_house_assignments_house_idx
  on public.sorting_house_assignments (house);

alter table public.sorting_cycles enable row level security;
alter table public.sorting_submissions enable row level security;
alter table public.sorting_submission_answers enable row level security;
alter table public.sorting_house_assignments enable row level security;

-- No anon/authenticated policies: participant writes go through the
-- Next.js server action using the service role key.

insert into public.sorting_cycles (label, status, opened_at)
select 'Fall 2026 Sorting', 'open', now()
where not exists (
  select 1 from public.sorting_cycles where status = 'open'
);

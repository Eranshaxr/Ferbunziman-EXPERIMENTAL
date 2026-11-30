-- Ferbunziman Supabase Schema (Progress & Spaced Repetition Sync)
-- Run in the Supabase SQL Editor when connecting cloud auth & sync.

create table if not exists public.learner_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  source_language text not null check (source_language in ('de', 'en', 'tr')),
  active_dialect text not null check (active_dialect in ('kurmanci', 'sorani')),
  sorani_script text not null check (sorani_script in ('arabic', 'hawar')),
  daily_goal_minutes integer not null default 10,
  xp integer not null default 0,
  streak_days integer not null default 0,
  last_active_date text,
  hearts integer not null default 5,
  progress_by_dialect jsonb not null default '{}'::jsonb,
  srs_queue jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.learner_progress enable row level security;

create policy "Learners can read own progress"
  on public.learner_progress
  for select
  using (auth.uid() = user_id);

create policy "Learners can insert own progress"
  on public.learner_progress
  for insert
  with check (auth.uid() = user_id);

create policy "Learners can update own progress"
  on public.learner_progress
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

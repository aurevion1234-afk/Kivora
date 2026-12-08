-- Kivora Phase 1: account-owned workspace data
-- Run this migration in Supabase SQL Editor. Safe to run more than once.

create table if not exists public.kivora_tasks (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  category text not null default 'Personal' check (char_length(category) <= 40),
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  due text not null default 'Anytime' check (char_length(due) <= 40),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kivora_notes (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists kivora_tasks_user_created_idx on public.kivora_tasks(user_id, created_at);
create index if not exists kivora_notes_user_created_idx on public.kivora_notes(user_id, created_at desc);

alter table public.kivora_tasks enable row level security;
alter table public.kivora_notes enable row level security;

drop policy if exists "Users manage their own Kivora tasks" on public.kivora_tasks;
create policy "Users manage their own Kivora tasks"
on public.kivora_tasks for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage their own Kivora notes" on public.kivora_notes;
create policy "Users manage their own Kivora notes"
on public.kivora_notes for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update, delete on public.kivora_tasks to authenticated;
grant select, insert, update, delete on public.kivora_notes to authenticated;

-- Prevent clients from assigning ownership to another account:
-- user_id is always supplied from the authenticated JWT by the API layer.

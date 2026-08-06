-- Phase 1 schema. Users come from Supabase Auth (auth.users) automatically.
-- Run this in Supabase Studio > SQL Editor, or via `supabase db push`.

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  title text not null,
  context_note text,                       -- "why this matters"
  created_at timestamptz default now(),
  completed_at timestamptz
);

create table if not exists task_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks on delete cascade not null,
  content text not null,
  order_index int not null,
  completed boolean default false
);

create table if not exists dopamine_menu_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  label text not null,
  order_index int default 0
);

create table if not exists presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  name text not null,
  enabled_feature_ids text[] not null,
  feature_configs jsonb default '{}',      -- new features store settings here, no migration needed
  layout jsonb,                            -- board geometry: [{i,x,y,w,h,minW,minH}, ...]
  appearance jsonb,                        -- { widgetStyles, boardStyle }: colours + photo keys
  created_at timestamptz default now()
);

create table if not exists session_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  preset_id uuid references presets on delete set null,
  task_id uuid references tasks on delete set null,
  started_at timestamptz not null,
  ended_at timestamptz,
  felt_rating int check (felt_rating between 1 and 5),
  note text
);

-- Added beyond the original spec: the visible-notes scratchpad needs somewhere to live.
-- One row per user, hence the unique constraint (the client upserts on user_id).
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid() unique,
  content text not null default '',
  updated_at timestamptz default now()
);

create index if not exists task_steps_task_id_idx on task_steps (task_id, order_index);
create index if not exists tasks_user_created_idx on tasks (user_id, created_at desc);
create index if not exists session_logs_user_started_idx on session_logs (user_id, started_at desc);

-- Row Level Security. Turn this on before there are real users, not after.
alter table tasks enable row level security;
alter table task_steps enable row level security;
alter table dopamine_menu_items enable row level security;
alter table presets enable row level security;
alter table session_logs enable row level security;
alter table notes enable row level security;

-- Tables with a direct user_id: one policy covering all four commands.
create policy "own rows" on tasks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on dopamine_menu_items
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on presets
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on session_logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on notes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- task_steps has no user_id; ownership is inherited through the parent task.
create policy "own rows via task" on task_steps
  for all
  using (exists (select 1 from tasks t where t.id = task_steps.task_id and t.user_id = auth.uid()))
  with check (exists (select 1 from tasks t where t.id = task_steps.task_id and t.user_id = auth.uid()));

-- The project was created with "automatically expose new tables" off, so tables are
-- invisible to the Data API until a role is granted access. Two independent layers:
--   GRANT   — may this role touch this table at all
--   POLICY  — which rows of it (already handled in 0001)
-- Both must pass. Only `authenticated` is granted; anonymous visitors get nothing.

grant usage on schema public to authenticated;

grant select, insert, update, delete on table
  tasks,
  task_steps,
  dopamine_menu_items,
  presets,
  session_logs,
  notes
to authenticated;

-- 0001 created its policies without a role, which defaults to PUBLIC — meaning they are
-- also evaluated for anonymous requests, where auth.uid() is null and nothing matches.
-- Harmless, but scoping them to `authenticated` states the intent plainly and avoids
-- pointless policy evaluation.
drop policy if exists "own rows" on tasks;
drop policy if exists "own rows" on dopamine_menu_items;
drop policy if exists "own rows" on presets;
drop policy if exists "own rows" on session_logs;
drop policy if exists "own rows" on notes;
drop policy if exists "own rows via task" on task_steps;

create policy "own rows" on tasks
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on dopamine_menu_items
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on presets
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on session_logs
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on notes
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own rows via task" on task_steps
  for all to authenticated
  using (exists (select 1 from tasks t where t.id = task_steps.task_id and t.user_id = auth.uid()))
  with check (exists (select 1 from tasks t where t.id = task_steps.task_id and t.user_id = auth.uid()));

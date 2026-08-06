-- Private bucket for user background photos. Unlike ambient audio, these are personal,
-- so the bucket is not public and the app reads them through signed URLs.
insert into storage.buckets (id, name, public)
values ('backgrounds', 'backgrounds', false)
on conflict (id) do nothing;

-- Files live at backgrounds/<user_id>/<key>.jpg, so ownership is the first path segment.
create policy "own backgrounds read"
  on storage.objects for select
  using (bucket_id = 'backgrounds' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own backgrounds write"
  on storage.objects for insert
  with check (bucket_id = 'backgrounds' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own backgrounds update"
  on storage.objects for update
  using (bucket_id = 'backgrounds' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "own backgrounds delete"
  on storage.objects for delete
  using (bucket_id = 'backgrounds' and (storage.foldername(name))[1] = auth.uid()::text);

-- Public read-only bucket for the ambient audio library.
-- The files are the same for everyone, so no per-user policy is needed.
insert into storage.buckets (id, name, public)
values ('ambient', 'ambient', true)
on conflict (id) do nothing;

create policy "public read ambient"
  on storage.objects for select
  using (bucket_id = 'ambient');

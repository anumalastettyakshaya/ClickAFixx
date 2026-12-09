insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'complaint-images',
  'complaint-images',
  true,
  5242880,
  array['image/jpeg', 'image/png']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public read access for complaint images"
  on storage.objects for select
  to public
  using (bucket_id = 'complaint-images');

create policy "Authenticated users can upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'complaint-images'
    and (storage.foldername(name))[1] in ('complaints', 'resolutions')
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "Users can delete own uploaded images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'complaint-images'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
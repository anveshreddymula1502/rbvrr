-- RBVRR file storage: private buckets and who may read or upload files.
--
-- Upload paths:
--   notices/<class_id>/<uuid>.<ext>   (admins may also use notices/school/...)
--   homework/<class_id>/<uuid>.<ext>
--   report-cards, avatars, gallery: any path, admin uploads only
--
-- Reading works through the table that points at the file: you can open a notice's
-- attachment only if you can read that notice row, a report card PDF only if you can
-- read that report_cards row, and so on. Those checks reuse the tables' own policies.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('notices', 'notices', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('homework', 'homework', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('report-cards', 'report-cards', false, 5242880, array['application/pdf']),
  ('gallery', 'gallery', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

-- The class id from the first folder of a storage path, or null if it is not a uuid.
create function public.storage_path_class_id(p_name text)
returns uuid language sql immutable set search_path = ''
as $$
  select case
    when (storage.foldername(p_name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then ((storage.foldername(p_name))[1])::uuid
  end;
$$;

create policy "admins manage all school files" on storage.objects
  for all to authenticated
  using (
    bucket_id in ('notices', 'homework', 'report-cards', 'gallery', 'avatars')
    and (select public.is_admin())
  )
  with check (
    bucket_id in ('notices', 'homework', 'report-cards', 'gallery', 'avatars')
    and (select public.is_admin())
  );

-- Reading: follow the table that references the file.

create policy "read notice attachments you can see" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'notices'
    and exists (select 1 from public.notices n where n.attachment_url = objects.name)
  );

create policy "read homework attachments you can see" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'homework'
    and exists (select 1 from public.homework h where h.attachment_url = objects.name)
  );

create policy "read report cards you can see" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'report-cards'
    and exists (select 1 from public.report_cards r where r.pdf_url = objects.name)
  );

create policy "read photos of students you can see" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and exists (select 1 from public.students s where s.photo_url = objects.name)
  );

create policy "members can read the gallery" on storage.objects
  for select to authenticated
  using (bucket_id = 'gallery' and (select public.is_member()));

-- Teachers upload notice and homework attachments into folders of classes they teach,
-- and can read back or remove only the files they uploaded.

create policy "teachers upload attachments for their classes" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('notices', 'homework')
    and public.is_teacher_of_class(public.storage_path_class_id(name))
  );

create policy "teachers read their own uploads" on storage.objects
  for select to authenticated
  using (bucket_id in ('notices', 'homework') and owner_id = (select auth.uid())::text);

create policy "teachers delete their own uploads" on storage.objects
  for delete to authenticated
  using (bucket_id in ('notices', 'homework') and owner_id = (select auth.uid())::text);

-- Timetable images: some classes keep their timetable as a photo or scan instead of rows in
-- public.timetables. classes.timetable_image_url points at a file in this bucket.
-- A timetable is not private, so every member may read them; only admins upload.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('timetables', 'timetables', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "members can read timetable images" on storage.objects
  for select to authenticated
  using (bucket_id = 'timetables' and (select public.is_member()));

create policy "admins manage timetable images" on storage.objects
  for all to authenticated
  using (bucket_id = 'timetables' and (select public.is_admin()))
  with check (bucket_id = 'timetables' and (select public.is_admin()));

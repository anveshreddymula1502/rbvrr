-- Any teacher of a class (class teacher or subject teacher) may mark and correct its
-- attendance, not only the class teacher. Still never for a future date, and the row
-- records who marked it. Developer's decision, 2026-11-12.

drop policy "class teachers can mark attendance" on public.attendance;
drop policy "class teachers can correct attendance" on public.attendance;

create policy "teachers of the class can mark attendance" on public.attendance
  for insert to authenticated
  with check (
    public.is_teacher_of_student(student_id)
    and date <= public.today_ist()
    and marked_by = (select auth.uid())
  );

create policy "teachers of the class can correct attendance" on public.attendance
  for update to authenticated
  using (public.is_teacher_of_student(student_id))
  with check (
    public.is_teacher_of_student(student_id)
    and date <= public.today_ist()
    and marked_by = (select auth.uid())
  );

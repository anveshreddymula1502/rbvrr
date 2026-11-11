-- RBVRR Row Level Security. docs/security.md explains every rule in plain English.
--
-- Helper functions are SECURITY DEFINER so they can look at other tables without
-- triggering those tables' policies (which would otherwise loop). They only ever
-- answer questions about the logged-in user (auth.uid()), never about other users.

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

create function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Admin, teacher or parent: anyone who belongs to the school right now (not alumni).
create function public.is_member()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role in ('admin', 'teacher', 'parent')
  );
$$;

create function public.is_class_teacher(p_class_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.classes where id = p_class_id and class_teacher_id = auth.uid());
$$;

create function public.is_subject_teacher(p_subject_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.subjects where id = p_subject_id and teacher_id = auth.uid());
$$;

-- Class teacher of the class, or teaches at least one subject in it.
create function public.is_teacher_of_class(p_class_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_class_teacher(p_class_id)
    or exists (select 1 from public.subjects where class_id = p_class_id and teacher_id = auth.uid());
$$;

create function public.is_teacher_of_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.students
    where id = p_student_id and public.is_teacher_of_class(class_id)
  );
$$;

create function public.is_class_teacher_of_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.students
    where id = p_student_id and public.is_class_teacher(class_id)
  );
$$;

create function public.is_parent_of_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.parent_students where parent_id = auth.uid() and student_id = p_student_id
  );
$$;

-- Has at least one current child in the class.
create function public.is_parent_in_class(p_class_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.parent_students ps
    join public.students s on s.id = ps.student_id
    where ps.parent_id = auth.uid() and s.class_id = p_class_id and s.is_active
  );
$$;

create function public.is_exam_published(p_exam_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.exams where id = p_exam_id and published_at is not null);
$$;

-- A teacher may enter marks when they teach the subject, the student is in that
-- subject's class, and the exam is for that same class.
create function public.can_enter_marks(p_exam_id uuid, p_student_id uuid, p_subject_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.subjects sub
    join public.students s on s.class_id = sub.class_id
    join public.exams e on e.class_id = sub.class_id
    where sub.id = p_subject_id
      and sub.teacher_id = auth.uid()
      and s.id = p_student_id
      and e.id = p_exam_id
  );
$$;

-- Today's date in India. The database clock runs in UTC, so plain current_date
-- would still be "yesterday" before 5:30 am IST.
create function public.today_ist()
returns date language sql stable set search_path = ''
as $$
  select (now() at time zone 'Asia/Kolkata')::date;
$$;

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere. With RLS on and no matching policy, access is denied.
-- ---------------------------------------------------------------------------

alter table public.school enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.subjects enable row level security;
alter table public.students enable row level security;
alter table public.parent_students enable row level security;
alter table public.notices enable row level security;
alter table public.homework enable row level security;
alter table public.attendance enable row level security;
alter table public.events enable row level security;
alter table public.timetables enable row level security;
alter table public.exams enable row level security;
alter table public.marks enable row level security;
alter table public.report_cards enable row level security;
alter table public.push_tokens enable row level security;

-- Admins can do everything on every school table.
do $$
declare t text;
begin
  foreach t in array array[
    'school', 'profiles', 'classes', 'subjects', 'students', 'parent_students', 'notices',
    'homework', 'attendance', 'events', 'timetables', 'exams', 'marks', 'report_cards'
  ] loop
    execute format(
      'create policy "admins can do everything" on public.%I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- School-wide reference data: readable by every member
-- ---------------------------------------------------------------------------

-- Readable before login too, so the login screen can show the school name, logo and phone.
create policy "anyone can read the school details" on public.school
  for select to anon, authenticated using (true);

create policy "members can read classes" on public.classes
  for select to authenticated using ((select public.is_member()));

create policy "members can read subjects" on public.subjects
  for select to authenticated using ((select public.is_member()));

create policy "members can read events" on public.events
  for select to authenticated using ((select public.is_member()));

create policy "members can read timetables" on public.timetables
  for select to authenticated using ((select public.is_member()));

create policy "members can read exams" on public.exams
  for select to authenticated using ((select public.is_member()));

-- ---------------------------------------------------------------------------
-- People
-- ---------------------------------------------------------------------------

create policy "users can read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "parents can read their own child links" on public.parent_students
  for select to authenticated using (parent_id = (select auth.uid()));

create policy "parents and teachers can read their students" on public.students
  for select to authenticated
  using (public.is_parent_of_student(id) or public.is_teacher_of_class(class_id));

-- Teacher names (no phone numbers) for timetables and "class teacher" labels.
-- This view runs with its owner's rights, so it can read profiles past RLS,
-- but it only ever returns id + name for staff, and only to logged-in members.
create view public.staff_names as
  select id, full_name from public.profiles
  where role in ('admin', 'teacher') and public.is_member();
revoke all on public.staff_names from anon;
grant select on public.staff_names to authenticated;

-- ---------------------------------------------------------------------------
-- Notices
-- ---------------------------------------------------------------------------

create policy "members can read notices meant for them" on public.notices
  for select to authenticated
  using (
    (audience = 'all' and (select public.is_member()))
    or (
      audience = 'class'
      and (public.is_teacher_of_class(class_id) or public.is_parent_in_class(class_id))
    )
  );

create policy "teachers can post notices to their classes" on public.notices
  for insert to authenticated
  with check (
    audience = 'class' and public.is_teacher_of_class(class_id) and created_by = (select auth.uid())
  );

create policy "teachers can edit their own notices" on public.notices
  for update to authenticated
  using (created_by = (select auth.uid()))
  with check (
    audience = 'class' and public.is_teacher_of_class(class_id) and created_by = (select auth.uid())
  );

create policy "teachers can delete their own notices" on public.notices
  for delete to authenticated using (created_by = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Homework
-- ---------------------------------------------------------------------------

create policy "parents and teachers can read homework for their classes" on public.homework
  for select to authenticated
  using (public.is_teacher_of_class(class_id) or public.is_parent_in_class(class_id));

create policy "subject teachers can post homework" on public.homework
  for insert to authenticated
  with check (public.is_subject_teacher(subject_id) and created_by = (select auth.uid()));

create policy "subject teachers can edit homework" on public.homework
  for update to authenticated
  using (public.is_subject_teacher(subject_id))
  with check (public.is_subject_teacher(subject_id));

create policy "subject teachers can delete homework" on public.homework
  for delete to authenticated using (public.is_subject_teacher(subject_id));

-- ---------------------------------------------------------------------------
-- Attendance: read by the child's parents and teachers, written by the class teacher
-- ---------------------------------------------------------------------------

create policy "parents and teachers can read attendance" on public.attendance
  for select to authenticated
  using (public.is_parent_of_student(student_id) or public.is_teacher_of_student(student_id));

create policy "class teachers can mark attendance" on public.attendance
  for insert to authenticated
  with check (
    public.is_class_teacher_of_student(student_id)
    and date <= public.today_ist()
    and marked_by = (select auth.uid())
  );

create policy "class teachers can correct attendance" on public.attendance
  for update to authenticated
  using (public.is_class_teacher_of_student(student_id))
  with check (
    public.is_class_teacher_of_student(student_id)
    and date <= public.today_ist()
    and marked_by = (select auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Marks and report cards: parents only see them after results are published
-- ---------------------------------------------------------------------------

create policy "teachers and parents can read marks" on public.marks
  for select to authenticated
  using (
    public.is_teacher_of_student(student_id)
    or (public.is_parent_of_student(student_id) and public.is_exam_published(exam_id))
  );

create policy "subject teachers can enter marks" on public.marks
  for insert to authenticated
  with check (
    public.can_enter_marks(exam_id, student_id, subject_id) and entered_by = (select auth.uid())
  );

create policy "subject teachers can change marks" on public.marks
  for update to authenticated
  using (public.can_enter_marks(exam_id, student_id, subject_id))
  with check (
    public.can_enter_marks(exam_id, student_id, subject_id) and entered_by = (select auth.uid())
  );

create policy "subject teachers can delete marks" on public.marks
  for delete to authenticated using (public.can_enter_marks(exam_id, student_id, subject_id));

create policy "teachers and parents can read report cards" on public.report_cards
  for select to authenticated
  using (
    public.is_teacher_of_student(student_id)
    or (public.is_parent_of_student(student_id) and public.is_exam_published(exam_id))
  );

-- ---------------------------------------------------------------------------
-- Push tokens: each user manages only their own devices
-- ---------------------------------------------------------------------------

create policy "users manage their own push tokens" on public.push_tokens
  for all to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

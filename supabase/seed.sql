-- Demo data for local development. Runs after the migrations on `npx supabase db reset`.
-- Every demo phone logs in with OTP 123456 (see [auth.sms.test_otp] in config.toml).
--
--   Admin      919000000001  Office Admin
--   Teacher    919000000011  K. Lakshmi    class teacher of Class 5-A; Maths in 5-A and 10-A
--   Teacher    919000000012  P. Ramesh     class teacher of Class 10-A; English and Science
--   Parent     919000000021  Venkat Rao    two children: Arjun (5-A) and Divya (10-A)
--   Parent     919000000022  Sujatha       Kiran (5-A), Meghana (UKG)
--   Parent     919000000023  Srinivas      Rahul (5-A), Sneha (10-A)
--   Parent     919000000024  Padma         Varun (10-A), Anvi (Nursery)

-- Office phone is not known yet; the admin fills it in later under School settings.
-- The UPI ID is a DUMMY (no real account): payments to it will fail in a UPI app.
-- Replace it with the school's merchant UPI ID before the pilot.
insert into public.school (name, short_name, address, academic_year, upi_id, upi_name)
values ('Raja Bahadur Venkata Rama Reddy High School', 'RBVRR', 'Nizamabad, Telangana', '2026-27',
  'demo.rbvrr@upi', 'RBVRR School (demo)');

-- Login accounts. In production these are created by the admin panel / CSV import.
insert into auth.users (
  instance_id, id, aud, role, phone, phone_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token, email_change_token_new,
  email_change, phone_change, phone_change_token, email_change_token_current, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.phone, now(),
  '{"provider": "phone", "providers": ["phone"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''
from (values
  ('00000000-0000-0000-0000-000000000001'::uuid, '919000000001'),
  ('00000000-0000-0000-0000-000000000011'::uuid, '919000000011'),
  ('00000000-0000-0000-0000-000000000012'::uuid, '919000000012'),
  ('00000000-0000-0000-0000-000000000021'::uuid, '919000000021'),
  ('00000000-0000-0000-0000-000000000022'::uuid, '919000000022'),
  ('00000000-0000-0000-0000-000000000023'::uuid, '919000000023'),
  ('00000000-0000-0000-0000-000000000024'::uuid, '919000000024')
) as u (id, phone);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at)
select gen_random_uuid(), id, id::text, 'phone',
  jsonb_build_object('sub', id::text, 'phone', phone), now(), now()
from auth.users;

insert into public.profiles (id, full_name, phone, role) values
  ('00000000-0000-0000-0000-000000000001', 'Office Admin', '919000000001', 'admin'),
  ('00000000-0000-0000-0000-000000000011', 'K. Lakshmi', '919000000011', 'teacher'),
  ('00000000-0000-0000-0000-000000000012', 'P. Ramesh', '919000000012', 'teacher'),
  ('00000000-0000-0000-0000-000000000021', 'Venkat Rao', '919000000021', 'parent'),
  ('00000000-0000-0000-0000-000000000022', 'Sujatha', '919000000022', 'parent'),
  ('00000000-0000-0000-0000-000000000023', 'Srinivas', '919000000023', 'parent'),
  ('00000000-0000-0000-0000-000000000024', 'Padma', '919000000024', 'parent');

-- Classes Nursery to 10, section A. Class ids end in the grade + 3 (Nursery ...01, Class 10 ...13).
insert into public.classes (id, grade, name, section)
select
  ('c0000000-0000-0000-0000-0000000000' || lpad((g + 3)::text, 2, '0'))::uuid,
  g,
  case g when -2 then 'Nursery' when -1 then 'LKG' when 0 then 'UKG' else 'Class ' || g end,
  'A'
from generate_series(-2, 10) as g;

update public.classes set class_teacher_id = '00000000-0000-0000-0000-000000000011'
  where id = 'c0000000-0000-0000-0000-000000000008'; -- Class 5-A
-- Class 10-A has no timetable rows, only an image (uploaded from supabase/seed-files/timetables/).
update public.classes set class_teacher_id = '00000000-0000-0000-0000-000000000012',
  timetable_image_url = 'c0000000-0000-0000-0000-000000000013/timetable.png'
  where id = 'c0000000-0000-0000-0000-000000000013'; -- Class 10-A

insert into public.subjects (id, class_id, name, teacher_id) values
  ('5b000000-0000-0000-0000-000000000501', 'c0000000-0000-0000-0000-000000000008', 'English', '00000000-0000-0000-0000-000000000012'),
  ('5b000000-0000-0000-0000-000000000502', 'c0000000-0000-0000-0000-000000000008', 'Mathematics', '00000000-0000-0000-0000-000000000011'),
  ('5b000000-0000-0000-0000-000000000503', 'c0000000-0000-0000-0000-000000000008', 'Telugu', '00000000-0000-0000-0000-000000000011'),
  ('5b000000-0000-0000-0000-000000001001', 'c0000000-0000-0000-0000-000000000013', 'English', '00000000-0000-0000-0000-000000000012'),
  ('5b000000-0000-0000-0000-000000001002', 'c0000000-0000-0000-0000-000000000013', 'Mathematics', '00000000-0000-0000-0000-000000000011'),
  ('5b000000-0000-0000-0000-000000001003', 'c0000000-0000-0000-0000-000000000013', 'Science', '00000000-0000-0000-0000-000000000012'),
  ('5b000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'General', null); -- UKG

insert into public.students (id, admission_no, full_name, dob, class_id, roll_no) values
  ('5d000000-0000-0000-0000-000000000001', 'RB2022001', 'Arjun', '2016-04-12', 'c0000000-0000-0000-0000-000000000008', 1),
  ('5d000000-0000-0000-0000-000000000002', 'RB2017004', 'Divya', '2011-08-03', 'c0000000-0000-0000-0000-000000000013', 1),
  ('5d000000-0000-0000-0000-000000000003', 'RB2022007', 'Kiran', '2016-01-22', 'c0000000-0000-0000-0000-000000000008', 2),
  ('5d000000-0000-0000-0000-000000000004', 'RB2025002', 'Meghana', '2021-06-15', 'c0000000-0000-0000-0000-000000000003', 1),
  ('5d000000-0000-0000-0000-000000000005', 'RB2022010', 'Rahul', '2015-11-30', 'c0000000-0000-0000-0000-000000000008', 3),
  ('5d000000-0000-0000-0000-000000000006', 'RB2017009', 'Sneha', '2011-02-19', 'c0000000-0000-0000-0000-000000000013', 2),
  ('5d000000-0000-0000-0000-000000000007', 'RB2017015', 'Varun', '2011-05-07', 'c0000000-0000-0000-0000-000000000013', 3),
  ('5d000000-0000-0000-0000-000000000008', 'RB2026003', 'Anvi', '2022-09-25', 'c0000000-0000-0000-0000-000000000001', 1);

-- More classmates for Class 5-A and 10-A (no parent logins), so the teacher's attendance
-- list looks like a real class. Roll numbers 4 to 18.
insert into public.students (id, admission_no, full_name, dob, class_id, roll_no) values
  ('5d000000-0000-0000-0000-000000000009', 'RB2022100', 'Aditya', '2016-01-01', 'c0000000-0000-0000-0000-000000000008', 4),
  ('5d000000-0000-0000-0000-000000000010', 'RB2022101', 'Bhavana', '2016-02-03', 'c0000000-0000-0000-0000-000000000008', 5),
  ('5d000000-0000-0000-0000-000000000011', 'RB2022102', 'Chaitanya', '2016-03-05', 'c0000000-0000-0000-0000-000000000008', 6),
  ('5d000000-0000-0000-0000-000000000012', 'RB2022103', 'Deepika', '2016-04-07', 'c0000000-0000-0000-0000-000000000008', 7),
  ('5d000000-0000-0000-0000-000000000013', 'RB2022104', 'Eshwar', '2016-05-09', 'c0000000-0000-0000-0000-000000000008', 8),
  ('5d000000-0000-0000-0000-000000000014', 'RB2022105', 'Gayathri', '2016-06-11', 'c0000000-0000-0000-0000-000000000008', 9),
  ('5d000000-0000-0000-0000-000000000015', 'RB2022106', 'Harsha', '2016-07-13', 'c0000000-0000-0000-0000-000000000008', 10),
  ('5d000000-0000-0000-0000-000000000016', 'RB2022107', 'Ishwarya', '2016-08-15', 'c0000000-0000-0000-0000-000000000008', 11),
  ('5d000000-0000-0000-0000-000000000017', 'RB2022108', 'Jagadeesh', '2016-09-17', 'c0000000-0000-0000-0000-000000000008', 12),
  ('5d000000-0000-0000-0000-000000000018', 'RB2022109', 'Keerthi', '2016-10-19', 'c0000000-0000-0000-0000-000000000008', 13),
  ('5d000000-0000-0000-0000-000000000019', 'RB2022110', 'Lokesh', '2016-11-21', 'c0000000-0000-0000-0000-000000000008', 14),
  ('5d000000-0000-0000-0000-000000000020', 'RB2022111', 'Manasa', '2016-12-23', 'c0000000-0000-0000-0000-000000000008', 15),
  ('5d000000-0000-0000-0000-000000000021', 'RB2022112', 'Nikhil', '2016-01-25', 'c0000000-0000-0000-0000-000000000008', 16),
  ('5d000000-0000-0000-0000-000000000022', 'RB2022113', 'Pranavi', '2016-02-27', 'c0000000-0000-0000-0000-000000000008', 17),
  ('5d000000-0000-0000-0000-000000000023', 'RB2022114', 'Sai Teja', '2016-03-02', 'c0000000-0000-0000-0000-000000000008', 18),
  ('5d000000-0000-0000-0000-000000000024', 'RB2017100', 'Abhinav', '2011-01-01', 'c0000000-0000-0000-0000-000000000013', 4),
  ('5d000000-0000-0000-0000-000000000025', 'RB2017101', 'Bhargavi', '2011-02-03', 'c0000000-0000-0000-0000-000000000013', 5),
  ('5d000000-0000-0000-0000-000000000026', 'RB2017102', 'Charan', '2011-03-05', 'c0000000-0000-0000-0000-000000000013', 6),
  ('5d000000-0000-0000-0000-000000000027', 'RB2017103', 'Harika', '2011-04-07', 'c0000000-0000-0000-0000-000000000013', 7),
  ('5d000000-0000-0000-0000-000000000028', 'RB2017104', 'Karthik', '2011-05-09', 'c0000000-0000-0000-0000-000000000013', 8),
  ('5d000000-0000-0000-0000-000000000029', 'RB2017105', 'Lavanya', '2011-06-11', 'c0000000-0000-0000-0000-000000000013', 9),
  ('5d000000-0000-0000-0000-000000000030', 'RB2017106', 'Mahesh', '2011-07-13', 'c0000000-0000-0000-0000-000000000013', 10),
  ('5d000000-0000-0000-0000-000000000031', 'RB2017107', 'Navya', '2011-08-15', 'c0000000-0000-0000-0000-000000000013', 11),
  ('5d000000-0000-0000-0000-000000000032', 'RB2017108', 'Pavan', '2011-09-17', 'c0000000-0000-0000-0000-000000000013', 12),
  ('5d000000-0000-0000-0000-000000000033', 'RB2017109', 'Ramya', '2011-10-19', 'c0000000-0000-0000-0000-000000000013', 13),
  ('5d000000-0000-0000-0000-000000000034', 'RB2017110', 'Sandeep', '2011-11-21', 'c0000000-0000-0000-0000-000000000013', 14),
  ('5d000000-0000-0000-0000-000000000035', 'RB2017111', 'Swathi', '2011-12-23', 'c0000000-0000-0000-0000-000000000013', 15),
  ('5d000000-0000-0000-0000-000000000036', 'RB2017112', 'Tarun', '2011-01-25', 'c0000000-0000-0000-0000-000000000013', 16),
  ('5d000000-0000-0000-0000-000000000037', 'RB2017113', 'Vaishnavi', '2011-02-27', 'c0000000-0000-0000-0000-000000000013', 17),
  ('5d000000-0000-0000-0000-000000000038', 'RB2017114', 'Yashwanth', '2011-03-02', 'c0000000-0000-0000-0000-000000000013', 18);

insert into public.parent_students (parent_id, student_id, relation) values
  ('00000000-0000-0000-0000-000000000021', '5d000000-0000-0000-0000-000000000001', 'father'),
  ('00000000-0000-0000-0000-000000000021', '5d000000-0000-0000-0000-000000000002', 'father'),
  ('00000000-0000-0000-0000-000000000022', '5d000000-0000-0000-0000-000000000003', 'mother'),
  ('00000000-0000-0000-0000-000000000022', '5d000000-0000-0000-0000-000000000004', 'mother'),
  ('00000000-0000-0000-0000-000000000023', '5d000000-0000-0000-0000-000000000005', 'father'),
  ('00000000-0000-0000-0000-000000000023', '5d000000-0000-0000-0000-000000000006', 'father'),
  ('00000000-0000-0000-0000-000000000024', '5d000000-0000-0000-0000-000000000007', 'mother'),
  ('00000000-0000-0000-0000-000000000024', '5d000000-0000-0000-0000-000000000008', 'mother');

-- Dates are relative to today so the demo always looks current.
-- The attachment file is uploaded from supabase/seed-files/notices/ (see config.toml).
insert into public.notices (title, body, attachment_url, audience, created_by, created_at) values
  ('Annual Day programme', 'All parents are invited to the Annual Day celebrations. The programme is attached.',
   'school/annual-day-programme.pdf', 'all', '00000000-0000-0000-0000-000000000001', now() - interval '3 hours');

-- Older school-wide notices, so the list has more than one page (20 per page).
insert into public.notices (title, body, audience, created_by, created_at)
select 'Weekly update ' || n, 'Assembly, sports practice and library timings for week ' || n || '.', 'all',
  '00000000-0000-0000-0000-000000000001', now() - (n || ' weeks')::interval
from generate_series(1, 24) as n;

insert into public.notices (title, body, audience, class_id, created_by, created_at) values
  ('School reopens after Diwali holidays', 'Classes resume as per the regular timetable. Please ensure uniforms are complete.', 'all', null, '00000000-0000-0000-0000-000000000001', now() - interval '2 days'),
  ('Class 5-A: Science project', 'Bring a model of the water cycle by next Friday. Groups of three.', 'class', 'c0000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000011', now() - interval '1 day'),
  ('Class 10-A: Extra classes for board exams', 'Extra classes from 4:00 to 5:00 pm, Monday to Friday, starting next week.', 'class', 'c0000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000012', now());

-- One of each: overdue, due today, tomorrow, this week, later; one with an attachment
-- (uploaded from supabase/seed-files/homework/).
insert into public.homework (class_id, subject_id, title, details, due_date, attachment_url, created_by) values
  ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000502', 'Fractions worksheet', 'Complete exercise 4.2, questions 1 to 10. The worksheet is attached.', current_date + 1,
   'c0000000-0000-0000-0000-000000000008/fractions-worksheet.pdf', '00000000-0000-0000-0000-000000000011'),
  ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000503', 'Telugu poem', 'Learn the first two stanzas of the poem on page 34 by heart.', current_date,
   null, '00000000-0000-0000-0000-000000000011'),
  ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000502', 'Times tables', 'Write the 12 and 13 times tables twice.', current_date - 3,
   null, '00000000-0000-0000-0000-000000000011'),
  ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000501', 'Library book review', 'Read any library book and write a half-page review.', current_date + 12,
   null, '00000000-0000-0000-0000-000000000012');

insert into public.homework (class_id, subject_id, title, details, due_date, created_by) values
  ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000501', 'Write a short story', 'One page story titled "My best friend".', current_date + 3, '00000000-0000-0000-0000-000000000012'),
  ('c0000000-0000-0000-0000-000000000013', '5b000000-0000-0000-0000-000000001003', 'Chemical reactions', 'Answer the in-text questions of chapter 1.', current_date + 2, '00000000-0000-0000-0000-000000000012'),
  ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000501', 'Map work', 'Mark the rivers of Telangana on the outline map.', current_date - 7, '00000000-0000-0000-0000-000000000012');

-- The parent app lists homework by the day it was given (last 7 days), so spread the
-- demo over the past week (India's date, not UTC), at 10 am India time. 'Map work' is
-- older and should not show.
update public.homework h
set created_at = (((now() at time zone 'Asia/Kolkata')::date - g.days_ago) + time '10:00') at time zone 'Asia/Kolkata'
from (values
  ('Fractions worksheet', 0), ('Telugu poem', 1), ('Write a short story', 1), ('Chemical reactions', 1),
  ('Library book review', 2), ('Times tables', 5), ('Map work', 9)
) as g (title, days_ago)
where h.title = g.title;

-- Attendance for Class 5-A and 10-A on every school day from 1 June (start of the school
-- year) to yesterday: not Sundays, not the holidays below. Today is left unmarked for
-- the teacher demo. A few absences (Rahul two days ago, others spread over the year)
-- and one old Leave for Arjun.
insert into public.attendance (student_id, date, status, marked_by)
select s.id, d::date,
  case
    when s.id = '5d000000-0000-0000-0000-000000000005' and d::date = current_date - 2 then 'absent'
    when s.id = '5d000000-0000-0000-0000-000000000001' and d::date = current_date - 30 then 'leave'
    when (extract(doy from d)::int + s.roll_no * 7) % 19 = 0 then 'absent'
    else 'present'
  end::public.attendance_status,
  c.class_teacher_id
from public.students s
join public.classes c on c.id = s.class_id
cross join generate_series(
  make_date(extract(year from current_date - interval '5 months')::int, 6, 1),
  current_date - 1, interval '1 day') as d
where s.class_id in ('c0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000013')
  and extract(isodow from d) <> 7
  and not (d::date between current_date - 40 and current_date - 36)  -- Dussehra holidays
  and not (d::date between current_date - 14 and current_date - 12); -- Diwali holidays

-- Leave requests: Arjun approved for today and tomorrow (shows in the 5-A register),
-- Kiran waiting for K. Lakshmi, Divya waiting for P. Ramesh.
insert into public.leave_requests (student_id, from_date, to_date, reason, status, requested_by, decided_by, decided_at, decision_note) values
  ('5d000000-0000-0000-0000-000000000001', current_date, current_date + 1, 'Cousin''s wedding in Hyderabad', 'approved',
   '00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000011', now() - interval '1 day', 'Approved. Enjoy the wedding.'),
  ('5d000000-0000-0000-0000-000000000003', current_date + 3, current_date + 4, 'Family function in our village', 'pending',
   '00000000-0000-0000-0000-000000000022', null, null, null),
  ('5d000000-0000-0000-0000-000000000002', current_date + 5, current_date + 5, 'Doctor appointment', 'pending',
   '00000000-0000-0000-0000-000000000021', null, null, null);

insert into public.events (title, description, start_date, end_date, type) values
  ('Parent-teacher meeting', 'Meet class teachers between 10 am and 1 pm.', current_date + 7, current_date + 7, 'ptm'),
  ('Children''s Day celebrations', 'Cultural programme in the school ground.', current_date + 3, current_date + 3, 'event'),
  ('Half-yearly exams', 'Timetable will be shared in a notice.', current_date + 20, current_date + 28, 'exam'),
  ('Sankranti holidays', 'School closed.', current_date + 60, current_date + 64, 'holiday'),
  ('Dussehra holidays', 'School closed.', current_date - 40, current_date - 36, 'holiday'),
  ('Diwali holidays', 'School closed.', current_date - 14, current_date - 12, 'holiday');

insert into public.timetables (class_id, day_of_week, period, subject_id, start_time, end_time) values
  ('c0000000-0000-0000-0000-000000000008', 1, 1, '5b000000-0000-0000-0000-000000000501', '09:00', '09:45'),
  ('c0000000-0000-0000-0000-000000000008', 1, 2, '5b000000-0000-0000-0000-000000000502', '09:45', '10:30'),
  ('c0000000-0000-0000-0000-000000000008', 1, 3, '5b000000-0000-0000-0000-000000000503', '10:45', '11:30'),
  ('c0000000-0000-0000-0000-000000000008', 2, 1, '5b000000-0000-0000-0000-000000000502', '09:00', '09:45'),
  ('c0000000-0000-0000-0000-000000000008', 2, 2, '5b000000-0000-0000-0000-000000000503', '09:45', '10:30'),
  ('c0000000-0000-0000-0000-000000000008', 2, 3, '5b000000-0000-0000-0000-000000000501', '10:45', '11:30');

-- Unit Test 1 is published; the 10-A half-yearly is not, so parents must not see its marks yet.
insert into public.exams (id, name, class_id, exam_date, published_at) values
  ('e0000000-0000-0000-0000-000000000001', 'Unit Test 1', 'c0000000-0000-0000-0000-000000000008', current_date - 30, now() - interval '20 days'),
  ('e0000000-0000-0000-0000-000000000002', 'Unit Test 1', 'c0000000-0000-0000-0000-000000000013', current_date - 30, now() - interval '20 days'),
  ('e0000000-0000-0000-0000-000000000003', 'Half-yearly', 'c0000000-0000-0000-0000-000000000013', current_date - 2, null),
  ('e0000000-0000-0000-0000-000000000004', 'Term 1', 'c0000000-0000-0000-0000-000000000003', current_date - 30, now() - interval '20 days'),
  ('e0000000-0000-0000-0000-000000000005', 'Half-yearly', 'c0000000-0000-0000-0000-000000000008', current_date - 2, null);

insert into public.marks (exam_id, student_id, subject_id, marks_obtained, max_marks, grade, entered_by)
select e.exam_id, s.id, sub.id, m.marks, 25, null, sub.teacher_id
from (values
  ('e0000000-0000-0000-0000-000000000001'::uuid, 'c0000000-0000-0000-0000-000000000008'::uuid),
  ('e0000000-0000-0000-0000-000000000002'::uuid, 'c0000000-0000-0000-0000-000000000013'::uuid),
  ('e0000000-0000-0000-0000-000000000003'::uuid, 'c0000000-0000-0000-0000-000000000013'::uuid)
) as e (exam_id, class_id)
join public.students s on s.class_id = e.class_id
join public.subjects sub on sub.class_id = e.class_id
cross join lateral (select 12 + (abs(hashtext(s.id::text || sub.id::text || e.exam_id::text)) % 14) as marks) m;

insert into public.marks (exam_id, student_id, subject_id, max_marks, remarks) values
  ('e0000000-0000-0000-0000-000000000004', '5d000000-0000-0000-0000-000000000004', '5b000000-0000-0000-0000-000000000001', 100,
   'Meghana recognises all letters and numbers up to 50. Enjoys rhymes and drawing.');

-- Marks approval. Published exams: every subject approved. 10-A Half-yearly: Mathematics
-- (teacher 9000000011) is waiting for the class teacher (9000000012); English and Science are
-- drafts the class teacher can send (their own subjects, approved at once). 5-A Half-yearly
-- has no marks yet, for trying marks entry.
insert into public.mark_submissions (exam_id, subject_id, status, submitted_by, submitted_at, decided_by, decided_at)
select e.id, sub.id, 'approved', sub.teacher_id, e.published_at - interval '1 day', c.class_teacher_id, e.published_at
from public.exams e
join public.classes c on c.id = e.class_id
join public.subjects sub on sub.class_id = e.class_id
where e.published_at is not null;

insert into public.mark_submissions (exam_id, subject_id, status, submitted_by, submitted_at) values
  ('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002', 'submitted',
   '00000000-0000-0000-0000-000000000011', now() - interval '3 hours');

-- Fees for 2026-27 (matches school.academic_year). Class 5-A and 10-A only.
-- Arjun also pays bus transport (items for him alone); his Term 2 tuition is part-paid,
-- and Divya's Term 2 tuition is unpaid, so the demo shows every state.
insert into public.fee_items (id, class_id, student_id, academic_year, term, type, amount, due_date) values
  ('fe000000-0000-0000-0000-000000000501', 'c0000000-0000-0000-0000-000000000008', null, '2026-27', 'Term 1', 'tuition', 8000, '2026-06-15'),
  ('fe000000-0000-0000-0000-000000000502', 'c0000000-0000-0000-0000-000000000008', null, '2026-27', 'Term 1', 'books', 2500, '2026-06-15'),
  ('fe000000-0000-0000-0000-000000000503', 'c0000000-0000-0000-0000-000000000008', null, '2026-27', 'Term 2', 'tuition', 8000, '2026-10-15'),
  ('fe000000-0000-0000-0000-000000000504', 'c0000000-0000-0000-0000-000000000008', null, '2026-27', 'Term 2', 'exam', 500, '2026-11-30'),
  ('fe000000-0000-0000-0000-000000000505', 'c0000000-0000-0000-0000-000000000008', null, '2026-27', 'Term 3', 'tuition', 8000, '2027-01-15'),
  ('fe000000-0000-0000-0000-000000000511', 'c0000000-0000-0000-0000-000000000008', '5d000000-0000-0000-0000-000000000001', '2026-27', 'Term 1', 'transport', 3000, '2026-06-15'),
  ('fe000000-0000-0000-0000-000000000512', 'c0000000-0000-0000-0000-000000000008', '5d000000-0000-0000-0000-000000000001', '2026-27', 'Term 2', 'transport', 3000, '2026-10-15'),
  ('fe000000-0000-0000-0000-000000000513', 'c0000000-0000-0000-0000-000000000008', '5d000000-0000-0000-0000-000000000001', '2026-27', 'Term 3', 'transport', 3000, '2027-01-15'),
  ('fe000000-0000-0000-0000-000000000101', 'c0000000-0000-0000-0000-000000000013', null, '2026-27', 'Term 1', 'tuition', 12000, '2026-06-15'),
  ('fe000000-0000-0000-0000-000000000102', 'c0000000-0000-0000-0000-000000000013', null, '2026-27', 'Term 2', 'tuition', 12000, '2026-10-15'),
  ('fe000000-0000-0000-0000-000000000103', 'c0000000-0000-0000-0000-000000000013', null, '2026-27', 'Term 3', 'tuition', 12000, '2027-01-15'),
  ('fe000000-0000-0000-0000-000000000104', 'c0000000-0000-0000-0000-000000000013', null, '2026-27', 'Term 3', 'exam', 1500, '2027-01-15');

-- Receipt numbers come from the default (RCPT-000001 ...), in this order.
insert into public.fee_payments (student_id, fee_item_id, amount_paid, paid_on, mode, recorded_by) values
  ('5d000000-0000-0000-0000-000000000001', 'fe000000-0000-0000-0000-000000000501', 8000, '2026-06-10', 'cash', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000001', 'fe000000-0000-0000-0000-000000000502', 2500, '2026-06-10', 'cash', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000001', 'fe000000-0000-0000-0000-000000000511', 3000, '2026-06-12', 'upi', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000002', 'fe000000-0000-0000-0000-000000000101', 12000, '2026-06-14', 'cheque', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000003', 'fe000000-0000-0000-0000-000000000501', 8000, '2026-06-08', 'upi', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000003', 'fe000000-0000-0000-0000-000000000502', 2500, '2026-06-08', 'upi', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000005', 'fe000000-0000-0000-0000-000000000501', 8000, '2026-06-20', 'cash', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000003', 'fe000000-0000-0000-0000-000000000503', 8000, '2026-10-05', 'bank_transfer', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000001', 'fe000000-0000-0000-0000-000000000503', 5000, '2026-10-20', 'upi', '00000000-0000-0000-0000-000000000001'),
  ('5d000000-0000-0000-0000-000000000001', 'fe000000-0000-0000-0000-000000000512', 3000, '2026-10-20', 'upi', '00000000-0000-0000-0000-000000000001');

-- Divya's parent said they paid Term 2 by UPI; the office has not confirmed it yet.
insert into public.fee_payment_claims (student_id, academic_year, term, amount, utr, submitted_by, created_at) values
  ('5d000000-0000-0000-0000-000000000002', '2026-27', 'Term 2', 12000, '612345678901',
   '00000000-0000-0000-0000-000000000021', now() - interval '1 day');

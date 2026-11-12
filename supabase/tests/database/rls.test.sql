-- Row Level Security tests. Run with: npx supabase test db
-- Uses the demo data from supabase/seed.sql and pretends to be each user in turn.
begin;
create extension if not exists pgtap with schema extensions;
select plan(62);

-- Attendance tests use the most recent Sunday: in the past, and never marked in the demo
-- data, so they do not clash with attendance saved while trying the app.
create function pg_temp.last_sunday() returns date language sql as $$
  select public.today_ist() - extract(isodow from public.today_ist())::int; -- Mon 1 ... Sun 7
$$;

create function pg_temp.login_as(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
$$;

-- Leave requests used below, created directly (as the database owner):
--   L1 Kiran (5-A) pending, L2 Divya (10-A) pending,
--   L3 Rahul (5-A) approved for the week up to last Sunday.
-- Existing requests (demo data, or ones made while trying the app) are cleared first so
-- they cannot overlap these; everything here is rolled back at the end.
delete from public.leave_requests;
insert into public.leave_requests (id, student_id, from_date, to_date, reason, status, requested_by) values
  ('1e000000-0000-0000-0000-000000000001', '5d000000-0000-0000-0000-000000000003',
   public.today_ist() + 5, public.today_ist() + 6, 'Family function', 'pending', '00000000-0000-0000-0000-000000000022'),
  ('1e000000-0000-0000-0000-000000000002', '5d000000-0000-0000-0000-000000000002',
   public.today_ist() + 5, public.today_ist() + 5, 'Doctor visit', 'pending', '00000000-0000-0000-0000-000000000021'),
  ('1e000000-0000-0000-0000-000000000003', '5d000000-0000-0000-0000-000000000005',
   pg_temp.last_sunday() - 7, pg_temp.last_sunday(), 'Out of town', 'approved', '00000000-0000-0000-0000-000000000023');

-- ---------------------------------------------------------------------------
-- Parent Venkat Rao: children Arjun (5-A) and Divya (10-A)
-- ---------------------------------------------------------------------------
set local role authenticated;
select pg_temp.login_as('00000000-0000-0000-0000-000000000021');

select is((select count(*)::int from public.students), 2, 'parent sees only their own two children');
select is_empty(
  $$ select 1 from public.students where id = '5d000000-0000-0000-0000-000000000003' $$,
  'parent cannot read another family''s child'
);
select is((select count(*)::int from public.profiles), 1, 'parent can read only their own profile');
select is_empty(
  $$ select 1 from public.attendance where student_id = '5d000000-0000-0000-0000-000000000005' $$,
  'parent cannot read another child''s attendance'
);
select is(
  (select count(*)::int from public.notices where audience = 'class'), 2,
  'parent sees the class notices of both children''s classes'
);
select ok(
  (select count(*) from public.notices where audience = 'all') > 0,
  'parent sees school-wide notices'
);
select is(
  (select count(*)::int from public.marks where exam_id = 'e0000000-0000-0000-0000-000000000001'),
  3, 'parent sees published marks for their child'
);
select is_empty(
  $$ select 1 from public.marks where exam_id = 'e0000000-0000-0000-0000-000000000003' $$,
  'parent cannot see marks before results are published'
);
select is((select count(*)::int from public.staff_names), 3, 'parent can read staff names');
select is(
  (select count(*)::int from storage.objects where bucket_id = 'timetables'), 1,
  'parent can see timetable images'
);
select throws_ok(
  $$ insert into public.attendance (student_id, date, status)
     values ('5d000000-0000-0000-0000-000000000001', current_date, 'present') $$,
  '42501', null, 'parent cannot mark attendance'
);
select is_empty(
  $$ update public.students set full_name = 'Changed' returning 1 $$,
  'parent cannot edit student records'
);
select is(
  (select count(*)::int from public.fee_items), 12,
  'parent sees fee items for both children''s classes and Arjun''s own transport fees'
);
select is(
  (select count(*)::int from public.fee_payments), 6,
  'parent sees payments for their own children only'
);
select throws_ok(
  $$ insert into public.fee_payments (student_id, fee_item_id, amount_paid, mode)
     values ('5d000000-0000-0000-0000-000000000001', 'fe000000-0000-0000-0000-000000000505', 8000, 'cash') $$,
  '42501', null, 'parent cannot record a payment'
);
select lives_ok(
  $$ insert into public.fee_payment_claims (student_id, academic_year, term, amount, utr, submitted_by)
     values ('5d000000-0000-0000-0000-000000000001', '2026-27', 'Term 2', 3500, '600000000001', auth.uid()) $$,
  'parent can submit a UPI payment claim for their own child'
);
select throws_ok(
  $$ insert into public.fee_payment_claims (student_id, academic_year, term, amount, utr, submitted_by)
     values ('5d000000-0000-0000-0000-000000000003', '2026-27', 'Term 2', 3500, '600000000002', auth.uid()) $$,
  '42501', null, 'parent cannot submit a claim for another family''s child'
);
select throws_ok(
  $$ insert into public.fee_payment_claims (student_id, academic_year, term, amount, utr, submitted_by, status)
     values ('5d000000-0000-0000-0000-000000000001', '2026-27', 'Term 3', 100, '600000000003', auth.uid(), 'confirmed') $$,
  '42501', null, 'parent cannot mark their own claim as confirmed'
);
select throws_ok(
  $$ select public.confirm_fee_claim((select id from public.fee_payment_claims where utr = '612345678901')) $$,
  '42501', null, 'parent cannot confirm a payment claim'
);

-- Leave: apply for own children, today or later, no overlaps; withdraw; never decide.
select lives_ok(
  $$ insert into public.leave_requests (student_id, from_date, to_date, reason, requested_by)
     values ('5d000000-0000-0000-0000-000000000001', public.today_ist() + 10, public.today_ist() + 11,
             'Wedding', auth.uid()) $$,
  'parent can apply for leave for their child'
);
select throws_ok(
  $$ insert into public.leave_requests (student_id, from_date, to_date, reason, requested_by)
     values ('5d000000-0000-0000-0000-000000000003', public.today_ist() + 10, public.today_ist() + 10,
             'Wedding', auth.uid()) $$,
  '42501', null, 'parent cannot apply for leave for someone else''s child'
);
select throws_ok(
  $$ insert into public.leave_requests (student_id, from_date, to_date, reason, requested_by)
     values ('5d000000-0000-0000-0000-000000000001', public.today_ist() - 1, public.today_ist() - 1,
             'Fever', auth.uid()) $$,
  '42501', null, 'parent cannot apply for leave for a past day'
);
select throws_ok(
  $$ insert into public.leave_requests (student_id, from_date, to_date, reason, requested_by)
     values ('5d000000-0000-0000-0000-000000000001', public.today_ist() + 11, public.today_ist() + 12,
             'Trip', auth.uid()) $$,
  '23P01', null, 'leave requests for the same days cannot overlap'
);
select lives_ok(
  $$ select public.withdraw_leave((select id from public.leave_requests
       where student_id = '5d000000-0000-0000-0000-000000000001' and from_date = public.today_ist() + 10)) $$,
  'parent can withdraw a pending request'
);
select throws_ok(
  $$ select public.decide_leave('1e000000-0000-0000-0000-000000000002', true, '') $$,
  '42501', null, 'parent cannot approve leave'
);
select is(
  (select count(*)::int from public.leave_requests
   where student_id not in ('5d000000-0000-0000-0000-000000000001', '5d000000-0000-0000-0000-000000000002')),
  0, 'parent sees only their own children''s leave requests'
);

-- ---------------------------------------------------------------------------
-- Parent Sujatha: children in 5-A and UKG (no class notice for UKG)
-- ---------------------------------------------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000022');
select is(
  (select count(*)::int from public.notices where audience = 'class'), 1,
  'parent does not see notices for other classes'
);
select is(
  (select count(*)::int from public.fee_items where student_id is not null), 0,
  'parent does not see another child''s personal fee items (transport)'
);
select is(
  (select count(*)::int from public.fee_payments
   where student_id <> '5d000000-0000-0000-0000-000000000003'), 0,
  'parent does not see other families'' payments'
);

-- ---------------------------------------------------------------------------
-- Teacher K. Lakshmi: class teacher of 5-A, teaches Maths in 5-A and 10-A
-- ---------------------------------------------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000011');

select is((select count(*)::int from public.students), 36, 'teacher sees students of classes they teach');
select is((select count(*)::int from public.profiles), 1, 'teacher cannot read other people''s phone numbers');
select is((select count(*)::int from public.fee_payments), 0, 'teachers cannot see fee payments');
select lives_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000001', pg_temp.last_sunday(), 'present', auth.uid()) $$,
  'class teacher can mark attendance for their class'
);
-- Once saved, a day is locked for teachers; only the office can change it.
select throws_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000001', pg_temp.last_sunday(), 'absent', auth.uid()) $$,
  '23505', null, 'saving a day again is refused'
);
update public.attendance set status = 'absent'
  where student_id = '5d000000-0000-0000-0000-000000000001' and date = pg_temp.last_sunday();
select is(
  (select status::text from public.attendance
   where student_id = '5d000000-0000-0000-0000-000000000001' and date = pg_temp.last_sunday()),
  'present', 'teacher cannot change attendance once saved'
);
select lives_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000002', pg_temp.last_sunday(), 'present', auth.uid()) $$,
  'subject teacher can mark attendance for a class they teach'
);
select throws_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000004', pg_temp.last_sunday(), 'present', auth.uid()) $$,
  '42501', null, 'teacher cannot mark attendance for a class they do not teach'
);
select throws_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000003', public.today_ist() + 1, 'present', auth.uid()) $$,
  '42501', null, 'attendance cannot be marked for a future date'
);
select throws_ok(
  $$ insert into public.notices (title, audience, class_id, created_by)
     values ('Hello', 'class', 'c0000000-0000-0000-0000-000000000004', auth.uid()) $$,
  '42501', null, 'teacher cannot post a notice to a class they do not teach'
);
select throws_ok(
  $$ insert into public.notices (title, audience, created_by) values ('Hello', 'all', auth.uid()) $$,
  '42501', null, 'teacher cannot post a school-wide notice'
);
select throws_ok(
  $$ insert into public.marks (exam_id, student_id, subject_id, marks_obtained, max_marks, entered_by)
     values ('e0000000-0000-0000-0000-000000000003', '5d000000-0000-0000-0000-000000000002',
             '5b000000-0000-0000-0000-000000001001', 20, 25, auth.uid()) $$,
  '42501', null, 'teacher cannot enter marks for a subject they do not teach'
);

-- Posting (step 3.3): homework only for subjects they teach; notices only for their own
-- classes, and only their own notices can be removed; attachments only in their classes.
select lives_ok(
  $$ insert into public.homework (class_id, subject_id, title, due_date, created_by)
     values ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000502',
             'Test homework', public.today_ist() + 1, auth.uid()) $$,
  'subject teacher can post homework for their subject'
);
select throws_ok(
  $$ insert into public.homework (class_id, subject_id, title, due_date, created_by)
     values ('c0000000-0000-0000-0000-000000000008', '5b000000-0000-0000-0000-000000000501',
             'Test homework', public.today_ist() + 1, auth.uid()) $$,
  '42501', null, 'teacher cannot post homework for a subject someone else teaches'
);
select lives_ok(
  $$ insert into public.notices (title, audience, class_id, created_by)
     values ('Test notice', 'class', 'c0000000-0000-0000-0000-000000000008', auth.uid()) $$,
  'teacher can post a notice to a class they teach'
);
delete from public.notices where title = 'Class 10-A: Extra classes for board exams';
select is(
  (select count(*)::int from public.notices where title = 'Class 10-A: Extra classes for board exams'),
  1, 'teacher cannot delete another teacher''s notice'
);
select lives_ok(
  $$ insert into storage.objects (bucket_id, name, owner_id)
     values ('homework', 'c0000000-0000-0000-0000-000000000008/test.pdf', auth.uid()::text) $$,
  'teacher can upload a homework file into a class they teach'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name, owner_id)
     values ('homework', 'c0000000-0000-0000-0000-000000000003/test.pdf', auth.uid()::text) $$,
  '42501', null, 'teacher cannot upload into a class they do not teach'
);

-- Leave: the class teacher decides; a child on approved leave cannot be saved Present
-- until the class teacher cancels that day, which turns a saved Absent into Present.
select lives_ok(
  $$ select public.decide_leave('1e000000-0000-0000-0000-000000000001', true, 'Approved') $$,
  'class teacher can approve leave for their class'
);
select throws_ok(
  $$ select public.decide_leave('1e000000-0000-0000-0000-000000000002', false, '') $$,
  '42501', null, 'subject teacher cannot decide leave for another class'
);
select throws_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000005', pg_temp.last_sunday(), 'present', auth.uid()) $$,
  '42501', null, 'a child on approved leave cannot be saved Present'
);
select lives_ok(
  $$ insert into public.attendance (student_id, date, status, marked_by)
     values ('5d000000-0000-0000-0000-000000000005', pg_temp.last_sunday(), 'absent', auth.uid()) $$,
  'a child on approved leave is saved Absent'
);
select lives_ok(
  $$ select public.cancel_leave_day('1e000000-0000-0000-0000-000000000003', pg_temp.last_sunday(), 'Came to school') $$,
  'class teacher can cancel one day of a leave'
);
select is(
  (select status::text from public.attendance
   where student_id = '5d000000-0000-0000-0000-000000000005' and date = pg_temp.last_sunday()),
  'present', 'cancelling a leave day turns the saved Absent into Present'
);

-- ---------------------------------------------------------------------------
-- Teacher P. Ramesh: teaches English in 5-A, class teacher of 10-A
-- ---------------------------------------------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000012');
select throws_ok(
  $$ select public.cancel_leave_day('1e000000-0000-0000-0000-000000000003', pg_temp.last_sunday() - 7, '') $$,
  '42501', null, 'subject teacher cannot cancel leave'
);

-- ---------------------------------------------------------------------------
-- Not logged in
-- ---------------------------------------------------------------------------
set local role anon;
select is((select count(*)::int from public.school), 1, 'login screen can read school details');
select is((select count(*)::int from public.students), 0, 'anonymous users see no students');
select is(
  (select count(*)::int from storage.objects where bucket_id = 'timetables'), 0,
  'anonymous users see no timetable images'
);

-- ---------------------------------------------------------------------------
-- Admin
-- ---------------------------------------------------------------------------
set local role authenticated;
select pg_temp.login_as('00000000-0000-0000-0000-000000000001');
select is((select count(*)::int from public.students), 38, 'admin sees every student');
select lives_ok(
  $$ select public.confirm_fee_claim((select id from public.fee_payment_claims where utr = '612345678901')) $$,
  'admin can confirm a pending claim'
);
select is(
  (select sum(p.amount_paid)::int from public.fee_payments p join public.fee_items i on i.id = p.fee_item_id
   where p.student_id = '5d000000-0000-0000-0000-000000000002' and i.term = 'Term 2'),
  12000, 'confirming records payments that clear the term'
);
select is(
  (select status::text from public.fee_payment_claims where utr = '612345678901'), 'confirmed',
  'the claim is marked confirmed'
);
insert into public.fee_payment_claims (student_id, academic_year, term, amount, utr, submitted_by)
values ('5d000000-0000-0000-0000-000000000002', '2026-27', 'Term 3', 999999, '600000000009', auth.uid());
select throws_like(
  $$ select public.confirm_fee_claim((select id from public.fee_payment_claims where utr = '600000000009')) $$,
  '%more than what is due%', 'a claim larger than what is due is not confirmed'
);

select * from finish();
rollback;

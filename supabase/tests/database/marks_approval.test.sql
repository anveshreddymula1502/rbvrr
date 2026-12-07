-- Marks approval tests (migration 20261112000007). Run with: npx supabase test db
-- Uses the demo data: 10-A Half-yearly has every mark entered, Mathematics (teacher 011)
-- is waiting for the class teacher (012), English and Science (012's own) are drafts.
-- 5-A Half-yearly has no marks; its class teacher is 011.
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

create function pg_temp.login_as(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
$$;

create function pg_temp.status(p_exam uuid, p_subject uuid) returns text language sql as $$
  select status::text from public.mark_submissions where exam_id = p_exam and subject_id = p_subject;
$$;

set local role authenticated;

-- Subject teacher 011 (Mathematics in 10-A, waiting for approval) -----------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000011');

select is(
  pg_temp.status('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002'),
  'submitted', 'the subject teacher sees their marks are waiting'
);
select throws_ok(
  $$ insert into public.marks (exam_id, student_id, subject_id, marks_obtained, max_marks, entered_by)
     values ('e0000000-0000-0000-0000-000000000003', '5d000000-0000-0000-0000-000000000002',
             '5b000000-0000-0000-0000-000000001002', 20, 25, auth.uid())
     on conflict (exam_id, student_id, subject_id) do update set marks_obtained = excluded.marks_obtained $$,
  '42501', null, 'marks waiting for approval cannot be changed'
);
select throws_ok(
  $$ select public.decide_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002', true, null) $$,
  '42501', null, 'a subject teacher cannot approve marks'
);
select throws_ok(
  $$ select public.submit_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001001') $$,
  '42501', null, 'a teacher cannot send marks for a subject they do not teach'
);
select throws_ok(
  $$ select public.publish_exam_if_complete('e0000000-0000-0000-0000-000000000003') $$,
  '42501', null, 'nobody can publish an exam directly'
);

-- Class teacher 012 sends Mathematics back ----------------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000012');

select throws_like(
  $$ select public.decide_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002', false, '  ') $$,
  'note_required%', 'sending marks back needs a note'
);
select lives_ok(
  $$ select public.decide_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002', false, 'Check roll 2') $$,
  'the class teacher can send marks back with a note'
);

-- 011 corrects and sends again ----------------------------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000011');

select is(
  (select decision_note from public.mark_submissions
   where exam_id = 'e0000000-0000-0000-0000-000000000003' and subject_id = '5b000000-0000-0000-0000-000000001002'),
  'Check roll 2', 'the subject teacher sees the note'
);
update public.marks set marks_obtained = 24
where exam_id = 'e0000000-0000-0000-0000-000000000003'
  and subject_id = '5b000000-0000-0000-0000-000000001002'
  and student_id = '5d000000-0000-0000-0000-000000000006';
select is(
  (select marks_obtained::int from public.marks
   where exam_id = 'e0000000-0000-0000-0000-000000000003'
     and subject_id = '5b000000-0000-0000-0000-000000001002'
     and student_id = '5d000000-0000-0000-0000-000000000006'),
  24, 'marks sent back can be corrected'
);
select is(
  public.submit_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002')::text,
  'submitted', 'sending again waits for the class teacher'
);

-- 012 approves Mathematics, then sends their own subjects -------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000012');

select lives_ok(
  $$ select public.decide_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001002', true, null) $$,
  'the class teacher can approve marks'
);
select is(
  (select published_at from public.exams where id = 'e0000000-0000-0000-0000-000000000003'),
  null, 'the exam is not published while other subjects are drafts'
);
select is(
  public.submit_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001001')::text,
  'approved', 'the class teacher''s own subject is approved when sent'
);
select is(
  public.submit_marks('e0000000-0000-0000-0000-000000000003', '5b000000-0000-0000-0000-000000001003')::text,
  'approved', 'the last subject is approved too'
);
select isnt(
  (select published_at from public.exams where id = 'e0000000-0000-0000-0000-000000000003'),
  null, 'with every subject approved, the exam is published'
);

-- 012 teaches English in 5-A, where 011 is the class teacher ----------------------------
select throws_like(
  $$ select public.submit_marks('e0000000-0000-0000-0000-000000000005', '5b000000-0000-0000-0000-000000000501') $$,
  'marks_incomplete%', 'marks cannot be sent until every student has them'
);
insert into public.marks (exam_id, student_id, subject_id, marks_obtained, max_marks, entered_by)
select 'e0000000-0000-0000-0000-000000000005', s.id, '5b000000-0000-0000-0000-000000000501', 40, 50, auth.uid()
from public.students s where s.class_id = 'c0000000-0000-0000-0000-000000000008';
select is(
  public.submit_marks('e0000000-0000-0000-0000-000000000005', '5b000000-0000-0000-0000-000000000501')::text,
  'submitted', 'another class''s subject waits for that class teacher'
);

-- After approval nobody but the office changes marks ------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000011');

update public.marks set marks_obtained = 1
where exam_id = 'e0000000-0000-0000-0000-000000000003'
  and subject_id = '5b000000-0000-0000-0000-000000001002';
select is(
  (select count(*)::int from public.marks
   where exam_id = 'e0000000-0000-0000-0000-000000000003'
     and subject_id = '5b000000-0000-0000-0000-000000001002' and marks_obtained = 1),
  0, 'approved marks cannot be changed by the subject teacher'
);

-- Parents -------------------------------------------------------------------------------
select pg_temp.login_as('00000000-0000-0000-0000-000000000021');

select is(
  (select count(*)::int from public.marks where exam_id = 'e0000000-0000-0000-0000-000000000003'
     and student_id = '5d000000-0000-0000-0000-000000000002'),
  3, 'once published, the parent sees the marks'
);
select is(
  (select count(*)::int from public.mark_submissions), 0, 'parents cannot see the approval steps'
);

select * from finish();
rollback;

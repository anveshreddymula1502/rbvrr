-- Marks approval (plan step 3.4). docs/security.md explains the rules.
--
-- Per exam and subject:
--   Draft (no row here) -> subject teacher sends -> 'submitted'
--   'submitted' -> class teacher approves -> 'approved' (locked)
--   'submitted' -> class teacher sends back with a note -> 'returned' (editable again)
-- When the class teacher teaches the subject themselves, sending approves it at once.
-- When every subject of the exam's class is approved, the exam is published and
-- parents can see its marks (the existing marks policy already checks published_at).
-- Only admins change marks after that.

create type public.marks_status as enum ('submitted', 'approved', 'returned');

create table public.mark_submissions (
  exam_id uuid not null references public.exams (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  status public.marks_status not null,
  submitted_by uuid references public.profiles (id) on delete set null,
  submitted_at timestamptz not null default now(),
  decided_by uuid references public.profiles (id) on delete set null,
  decided_at timestamptz,
  decision_note text,
  primary key (exam_id, subject_id)
);
create index on public.mark_submissions (status);

alter table public.mark_submissions enable row level security;

create policy "admins can do everything" on public.mark_submissions
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- The subject's teacher and the class teacher see where a subject's marks stand.
-- Rows are only written through submit_marks() and decide_marks() below.
create policy "subject and class teachers can read mark submissions" on public.mark_submissions
  for select to authenticated
  using (
    public.is_subject_teacher(subject_id)
    or exists (
      select 1 from public.subjects s where s.id = subject_id and public.is_class_teacher(s.class_id)
    )
  );

-- Marks can be entered only while the subject is a draft or sent back, and the exam
-- is not published yet.
create or replace function public.can_enter_marks(p_exam_id uuid, p_student_id uuid, p_subject_id uuid)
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
      and e.published_at is null
      and not exists (
        select 1 from public.mark_submissions ms
        where ms.exam_id = p_exam_id
          and ms.subject_id = p_subject_id
          and ms.status in ('submitted', 'approved')
      )
  );
$$;

-- Publishes the exam once every subject of its class is approved.
create function public.publish_exam_if_complete(p_exam_id uuid)
returns void language sql security definer set search_path = ''
as $$
  update public.exams e
  set published_at = now()
  where e.id = p_exam_id
    and e.published_at is null
    and not exists (
      select 1 from public.subjects sub
      where sub.class_id = e.class_id
        and not exists (
          select 1 from public.mark_submissions ms
          where ms.exam_id = e.id and ms.subject_id = sub.id and ms.status = 'approved'
        )
    );
$$;

create function public.submit_marks(p_exam_id uuid, p_subject_id uuid)
returns public.marks_status language plpgsql security definer set search_path = ''
as $$
declare
  v_class_id uuid;
  v_status public.marks_status;
begin
  select sub.class_id into v_class_id
  from public.subjects sub
  join public.exams e on e.class_id = sub.class_id
  where sub.id = p_subject_id and e.id = p_exam_id and sub.teacher_id = auth.uid()
    and e.published_at is null;
  if v_class_id is null then
    raise exception 'Only the subject teacher can send these marks' using errcode = '42501';
  end if;

  if exists (
    select 1 from public.mark_submissions
    where exam_id = p_exam_id and subject_id = p_subject_id and status in ('submitted', 'approved')
  ) then
    raise exception 'marks_already_sent: these marks were already sent';
  end if;

  if exists (
    select 1 from public.students s
    where s.class_id = v_class_id and s.is_active
      and not exists (
        select 1 from public.marks m
        where m.exam_id = p_exam_id and m.subject_id = p_subject_id and m.student_id = s.id
      )
  ) then
    raise exception 'marks_incomplete: every student needs marks or Absent';
  end if;

  -- The class teacher's own subject needs no second look.
  v_status := case when public.is_class_teacher(v_class_id) then 'approved' else 'submitted' end;

  insert into public.mark_submissions as ms
    (exam_id, subject_id, status, submitted_by, submitted_at, decided_by, decided_at, decision_note)
  values (
    p_exam_id, p_subject_id, v_status, auth.uid(), now(),
    case when v_status = 'approved' then auth.uid() end,
    case when v_status = 'approved' then now() end,
    null
  )
  on conflict (exam_id, subject_id) do update
  set status = excluded.status,
      submitted_by = excluded.submitted_by,
      submitted_at = excluded.submitted_at,
      decided_by = excluded.decided_by,
      decided_at = excluded.decided_at,
      decision_note = null;

  if v_status = 'approved' then
    perform public.publish_exam_if_complete(p_exam_id);
  end if;
  return v_status;
end;
$$;

create function public.decide_marks(
  p_exam_id uuid, p_subject_id uuid, p_approve boolean, p_note text
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_class_id uuid;
begin
  select sub.class_id into v_class_id
  from public.mark_submissions ms
  join public.subjects sub on sub.id = ms.subject_id
  where ms.exam_id = p_exam_id and ms.subject_id = p_subject_id and ms.status = 'submitted'
  for update of ms;
  if v_class_id is null then
    raise exception 'No marks waiting for approval';
  end if;
  if not (public.is_class_teacher(v_class_id) or public.is_admin()) then
    raise exception 'Only the class teacher can approve marks' using errcode = '42501';
  end if;
  if not p_approve and coalesce(btrim(p_note), '') = '' then
    raise exception 'note_required: say what needs fixing';
  end if;

  update public.mark_submissions
  set status = case when p_approve then 'approved' else 'returned' end::public.marks_status,
      decided_by = auth.uid(),
      decided_at = now(),
      decision_note = nullif(btrim(p_note), '')
  where exam_id = p_exam_id and subject_id = p_subject_id;

  if p_approve then
    perform public.publish_exam_if_complete(p_exam_id);
  end if;
end;
$$;

revoke execute on function public.submit_marks(uuid, uuid) from anon;
revoke execute on function public.decide_marks(uuid, uuid, boolean, text) from anon;
-- Only called from the two functions above.
revoke execute on function public.publish_exam_if_complete(uuid) from public, anon, authenticated;

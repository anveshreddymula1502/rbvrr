-- Leave requests (plan step 6.3). docs/security.md explains the rules.
--
-- 1. A parent applies for leave for their own child, for today or later days (up to 60
--    days ahead). Sick days after the fact are simply Absent.
-- 2. Only the class teacher (or admin) approves or rejects it, through decide_leave().
--    The parent can withdraw it while it is still pending (withdraw_leave()).
-- 3. On a day covered by an approved leave the child counts as Absent: nobody can save
--    Present for them (attendance policy below).
-- 4. If the child came to school anyway, only the class teacher can cancel that one day
--    (cancel_leave_day()). If the day was already saved as Absent, it becomes Present:
--    the one way a saved attendance day changes from the app.

create type public.leave_status as enum ('pending', 'approved', 'rejected', 'withdrawn');

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  from_date date not null,
  to_date date not null,
  reason text not null check (length(btrim(reason)) between 1 and 500),
  status public.leave_status not null default 'pending',
  requested_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  decided_by uuid references public.profiles (id) on delete set null,
  decided_at timestamptz,
  decision_note text,
  check (to_date >= from_date)
);
create index on public.leave_requests (student_id, from_date);
create index on public.leave_requests (status);

-- Days the class teacher cancelled from an approved leave (the child came anyway).
create table public.leave_cancellations (
  request_id uuid not null references public.leave_requests (id) on delete cascade,
  date date not null,
  cancelled_by uuid default auth.uid() references public.profiles (id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now(),
  primary key (request_id, date)
);

alter table public.leave_requests enable row level security;
alter table public.leave_cancellations enable row level security;

create policy "admins can do everything" on public.leave_requests
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins can do everything" on public.leave_cancellations
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Teachers of the class read them too, so the register can show who is on leave.
create policy "parents and teachers can read leave requests" on public.leave_requests
  for select to authenticated
  using (public.is_parent_of_student(student_id) or public.is_teacher_of_student(student_id));

create policy "parents and teachers can read leave cancellations" on public.leave_cancellations
  for select to authenticated
  using (
    exists (
      select 1 from public.leave_requests r
      where r.id = request_id
        and (public.is_parent_of_student(r.student_id) or public.is_teacher_of_student(r.student_id))
    )
  );

-- Parents file a new, pending, undecided request for their own child, today or later.
create policy "parents can apply for leave for their children" on public.leave_requests
  for insert to authenticated
  with check (
    public.is_parent_of_student(student_id)
    and requested_by = (select auth.uid())
    and status = 'pending'
    and decided_by is null
    and decided_at is null
    and decision_note is null
    and from_date >= public.today_ist()
    and to_date <= public.today_ist() + 60
  );

-- One request at a time for the same days: a new pending or approved request may not
-- overlap another pending or approved one for the same child.
create function public.check_leave_overlap()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.status in ('pending', 'approved') and exists (
    select 1 from public.leave_requests r
    where r.student_id = new.student_id
      and r.id <> new.id
      and r.status in ('pending', 'approved')
      and r.from_date <= new.to_date
      and r.to_date >= new.from_date
  ) then
    raise exception 'leave_overlap: there is already a leave request for these days'
      using errcode = '23P01';
  end if;
  return new;
end;
$$;

create trigger leave_requests_no_overlap
  before insert or update on public.leave_requests
  for each row execute function public.check_leave_overlap();

-- Is the child on approved (and not cancelled) leave that day?
create function public.on_approved_leave(p_student_id uuid, p_date date)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.leave_requests r
    where r.student_id = p_student_id
      and r.status = 'approved'
      and p_date between r.from_date and r.to_date
      and not exists (
        select 1 from public.leave_cancellations c where c.request_id = r.id and c.date = p_date
      )
  );
$$;

-- Teachers may not save Present for a child on approved leave.
drop policy "teachers of the class can mark attendance" on public.attendance;
create policy "teachers of the class can mark attendance" on public.attendance
  for insert to authenticated
  with check (
    public.is_teacher_of_student(student_id)
    and date <= public.today_ist()
    and marked_by = (select auth.uid())
    and (status = 'absent' or not public.on_approved_leave(student_id, date))
  );

create function public.decide_leave(p_request_id uuid, p_approve boolean, p_note text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_student_id uuid;
begin
  select student_id into v_student_id
  from public.leave_requests where id = p_request_id and status = 'pending' for update;
  if v_student_id is null then
    raise exception 'No pending leave request with that id';
  end if;
  if not (public.is_class_teacher_of_student(v_student_id) or public.is_admin()) then
    raise exception 'Only the class teacher can decide leave requests' using errcode = '42501';
  end if;
  update public.leave_requests
  set status = case when p_approve then 'approved' else 'rejected' end::public.leave_status,
      decided_by = auth.uid(),
      decided_at = now(),
      decision_note = nullif(btrim(p_note), '')
  where id = p_request_id;
end;
$$;

create function public.withdraw_leave(p_request_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.leave_requests
  set status = 'withdrawn'
  where id = p_request_id and status = 'pending' and public.is_parent_of_student(student_id);
  if not found then
    raise exception 'No pending leave request of yours with that id' using errcode = '42501';
  end if;
end;
$$;

create function public.cancel_leave_day(p_request_id uuid, p_date date, p_note text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_request public.leave_requests;
begin
  select * into v_request from public.leave_requests where id = p_request_id;
  if v_request.id is null or v_request.status <> 'approved'
    or p_date not between v_request.from_date and v_request.to_date then
    raise exception 'No approved leave on that day';
  end if;
  if not (public.is_class_teacher_of_student(v_request.student_id) or public.is_admin()) then
    raise exception 'Only the class teacher can cancel leave' using errcode = '42501';
  end if;
  insert into public.leave_cancellations (request_id, date, cancelled_by, note)
  values (p_request_id, p_date, auth.uid(), coalesce(btrim(p_note), ''));

  -- Already saved as Absent: the child was in school after all.
  update public.attendance
  set status = 'present', marked_by = auth.uid()
  where student_id = v_request.student_id and date = p_date and status = 'absent';
end;
$$;

revoke execute on function public.decide_leave(uuid, boolean, text) from anon;
revoke execute on function public.withdraw_leave(uuid) from anon;
revoke execute on function public.cancel_leave_day(uuid, date, text) from anon;
revoke execute on function public.on_approved_leave(uuid, date) from anon;

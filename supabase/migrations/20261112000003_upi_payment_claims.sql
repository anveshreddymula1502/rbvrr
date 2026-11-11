-- Pay by UPI (no payment gateway). docs/security.md explains the rules.
--
-- 1. The school's UPI ID lives in public.school, so the office can change it.
-- 2. A parent pays in their UPI app, then submits a claim with the 12-digit UPI reference
--    (UTR). The claim stays 'pending' until the office finds that UTR in the bank statement.
-- 3. confirm_fee_claim() turns a claim into real fee_payments (with receipt numbers),
--    paying off the term's items in due-date order. reject_fee_claim() records why not.
--    Both are admin only: an admin user from the app, or someone working directly in the
--    database as its owner (Supabase Studio's SQL editor) until the admin panel exists.
--    App requests arrive through the API as 'authenticator' with a role such as
--    'authenticated' set, so they never pass the owner check.

create function public.can_review_fee_claims()
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_admin()
    or (
      session_user in ('postgres', 'supabase_admin')
      and current_setting('role', true) in ('none', 'postgres', 'supabase_admin')
    );
$$;

alter table public.school
  add column upi_id text check (upi_id ~ '^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$'),
  add column upi_name text;

create type public.claim_status as enum ('pending', 'confirmed', 'rejected');

create table public.fee_payment_claims (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  academic_year text not null,
  term text not null,
  amount numeric(10, 2) not null check (amount > 0),
  utr text not null unique check (utr ~ '^[0-9]{12}$'), -- one claim per bank transaction
  status public.claim_status not null default 'pending',
  submitted_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  review_note text
);
create index on public.fee_payment_claims (student_id);
create index on public.fee_payment_claims (status);

alter table public.fee_payment_claims enable row level security;

create policy "admins can do everything" on public.fee_payment_claims
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "parents can read their children's claims" on public.fee_payment_claims
  for select to authenticated
  using (public.is_parent_of_student(student_id));

-- Parents can only file a new, pending, unreviewed claim for their own child.
create policy "parents can submit claims for their children" on public.fee_payment_claims
  for insert to authenticated
  with check (
    public.is_parent_of_student(student_id)
    and submitted_by = (select auth.uid())
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and review_note is null
  );

-- Confirms a pending claim: records payments against the term's unpaid fee items,
-- oldest due date first, with mode 'upi' and the UTR in the note.
create function public.confirm_fee_claim(p_claim_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_claim public.fee_payment_claims;
  v_class_id uuid;
  v_left numeric(10, 2);
  v_item record;
  v_pay numeric(10, 2);
begin
  if not public.can_review_fee_claims() then
    raise exception 'Only the school office can confirm payments' using errcode = '42501';
  end if;

  select * into v_claim from public.fee_payment_claims where id = p_claim_id for update;
  if v_claim.id is null then
    raise exception 'Payment claim not found';
  end if;
  if v_claim.status <> 'pending' then
    raise exception 'This claim was already %', v_claim.status;
  end if;

  select class_id into v_class_id from public.students where id = v_claim.student_id;
  v_left := v_claim.amount;

  for v_item in
    select i.id, i.amount - coalesce(sum(p.amount_paid), 0) as balance
    from public.fee_items i
    left join public.fee_payments p
      on p.fee_item_id = i.id and p.student_id = v_claim.student_id
    where i.academic_year = v_claim.academic_year
      and i.term = v_claim.term
      and ((i.class_id = v_class_id and i.student_id is null) or i.student_id = v_claim.student_id)
    group by i.id, i.amount, i.due_date, i.type
    having i.amount - coalesce(sum(p.amount_paid), 0) > 0
    order by i.due_date, i.type
  loop
    exit when v_left <= 0;
    v_pay := least(v_left, v_item.balance);
    insert into public.fee_payments (student_id, fee_item_id, amount_paid, mode, note, recorded_by)
    values (v_claim.student_id, v_item.id, v_pay, 'upi', 'UPI ref ' || v_claim.utr, auth.uid());
    v_left := v_left - v_pay;
  end loop;

  if v_left > 0 then
    raise exception 'Claim is % more than what is due for %', v_left, v_claim.term;
  end if;

  update public.fee_payment_claims
  set status = 'confirmed', reviewed_by = auth.uid(), reviewed_at = now()
  where id = p_claim_id;
end;
$$;

create function public.reject_fee_claim(p_claim_id uuid, p_note text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.can_review_fee_claims() then
    raise exception 'Only the school office can reject payments' using errcode = '42501';
  end if;
  update public.fee_payment_claims
  set status = 'rejected', reviewed_by = auth.uid(), reviewed_at = now(), review_note = p_note
  where id = p_claim_id and status = 'pending';
  if not found then
    raise exception 'No pending claim with that id';
  end if;
end;
$$;

revoke execute on function public.confirm_fee_claim(uuid) from anon;
revoke execute on function public.reject_fee_claim(uuid, text) from anon;

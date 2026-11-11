-- Fees (plan step 6.1, parent side first). docs/security.md explains the rules.
--
-- fee_items: what a class owes per term, by type (tuition, transport ...). An item with a
--   student_id applies to that student only (e.g. transport for bus users).
-- fee_payments: money received at the office, one row per receipt.
-- Admins write everything; parents read only their own children's fees and payments.

create type public.fee_type as enum ('tuition', 'transport', 'books', 'exam', 'other');
create type public.payment_mode as enum ('cash', 'upi', 'card', 'cheque', 'bank_transfer');

create table public.fee_items (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid references public.students (id) on delete cascade, -- null = whole class
  academic_year text not null, -- e.g. '2026-27', same format as school.academic_year
  term text not null, -- 'Term 1', 'Term 2', 'Term 3'
  type public.fee_type not null default 'tuition',
  amount numeric(10, 2) not null check (amount > 0),
  due_date date not null,
  created_at timestamptz not null default now(),
  unique nulls not distinct (class_id, student_id, academic_year, term, type)
);
create index on public.fee_items (class_id, academic_year);
create index on public.fee_items (student_id);

-- Receipt numbers count up across the school: RCPT-000001, RCPT-000002 ...
create sequence public.fee_receipt_seq;

create table public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  fee_item_id uuid not null references public.fee_items (id) on delete restrict,
  amount_paid numeric(10, 2) not null check (amount_paid > 0),
  paid_on date not null default current_date,
  mode public.payment_mode not null,
  receipt_no text not null unique
    default 'RCPT-' || lpad(nextval('public.fee_receipt_seq')::text, 6, '0'),
  note text,
  recorded_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.fee_payments (student_id);
create index on public.fee_payments (fee_item_id);

alter table public.fee_items enable row level security;
alter table public.fee_payments enable row level security;

create policy "admins can do everything" on public.fee_items
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admins can do everything" on public.fee_payments
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Class-wide items: parents with a child in the class. Student items: that child's parents.
create policy "parents can read their children's fees" on public.fee_items
  for select to authenticated
  using (
    case
      when student_id is null then public.is_parent_in_class(class_id)
      else public.is_parent_of_student(student_id)
    end
  );

create policy "parents can read their children's payments" on public.fee_payments
  for select to authenticated
  using (public.is_parent_of_student(student_id));

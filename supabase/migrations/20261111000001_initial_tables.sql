-- RBVRR initial schema: tables, constraints and indexes.
-- Row Level Security policies are in 20261111000002_security_policies.sql.
--
-- Conventions:
--   * Phone numbers are stored like auth.users.phone: country code, no '+' (e.g. 919876543210).
--   * *_url columns hold a storage path inside the matching bucket, not a public URL.
--     The app turns them into signed URLs.

create type public.user_role as enum ('admin', 'teacher', 'parent', 'alumni');
create type public.notice_audience as enum ('all', 'class');
create type public.attendance_status as enum ('present', 'absent', 'leave');
create type public.event_type as enum ('holiday', 'exam', 'event', 'ptm');

-- One row only. Holds the school's name and contact details so nothing is hard-coded in the app.
create table public.school (
  id smallint primary key default 1 check (id = 1),
  name text not null,
  short_name text not null,
  logo_url text,
  address text,
  phone text,
  academic_year text not null, -- e.g. '2026-27'
  created_at timestamptz not null default now()
);

-- One row per login. The admin registers people (with their phone) before they can log in.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text not null unique check (phone ~ '^[0-9]{10,15}$'),
  role public.user_role not null,
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  grade smallint not null check (grade between -2 and 10), -- -2 Nursery, -1 LKG, 0 UKG, 1-10
  name text not null, -- display name: 'Nursery', 'LKG', 'UKG', 'Class 1' ... 'Class 10'
  section text not null default 'A',
  class_teacher_id uuid references public.profiles (id) on delete set null,
  timetable_image_url text, -- shown when a class has no timetable rows
  created_at timestamptz not null default now(),
  unique (grade, section)
);
create index on public.classes (class_teacher_id);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  name text not null,
  teacher_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (class_id, name),
  unique (id, class_id) -- lets homework and timetables check the subject belongs to the class
);
create index on public.subjects (teacher_id);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text not null unique,
  full_name text not null,
  dob date,
  class_id uuid not null references public.classes (id) on delete restrict,
  roll_no smallint check (roll_no > 0),
  photo_url text,
  is_active boolean not null default true, -- false once a student leaves or passes out
  created_at timestamptz not null default now(),
  unique (class_id, roll_no)
);

-- Many-to-many: one parent can have several children, a child can have two parents.
create table public.parent_students (
  parent_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  relation text not null default 'guardian' check (relation in ('father', 'mother', 'guardian')),
  primary key (parent_id, student_id)
);
create index on public.parent_students (student_id);

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  attachment_url text,
  audience public.notice_audience not null default 'all',
  class_id uuid references public.classes (id) on delete cascade,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check ((audience = 'class') = (class_id is not null))
);
create index on public.notices (class_id);
create index on public.notices (created_at desc);

create table public.homework (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  subject_id uuid not null,
  title text not null,
  details text not null default '',
  due_date date not null,
  attachment_url text,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (subject_id, class_id) references public.subjects (id, class_id) on delete cascade
);
create index on public.homework (class_id, due_date);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  date date not null,
  status public.attendance_status not null,
  marked_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (student_id, date)
);
create index on public.attendance (date);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  start_date date not null,
  end_date date not null,
  type public.event_type not null default 'event',
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index on public.events (start_date);

create table public.timetables (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 1 and 6), -- 1 Monday ... 6 Saturday
  period smallint not null check (period > 0),
  subject_id uuid not null,
  start_time time not null,
  end_time time not null,
  unique (class_id, day_of_week, period),
  foreign key (subject_id, class_id) references public.subjects (id, class_id) on delete cascade,
  check (end_time > start_time)
);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  name text not null, -- 'Unit Test 1', 'Half-yearly', 'Annual'
  class_id uuid not null references public.classes (id) on delete cascade,
  exam_date date,
  published_at timestamptz, -- parents see marks and report cards only after this is set
  created_at timestamptz not null default now()
);
create index on public.exams (class_id);

create table public.marks (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  marks_obtained numeric(5, 2) check (marks_obtained >= 0),
  max_marks numeric(5, 2) not null default 100 check (max_marks > 0),
  grade text,
  remarks text, -- descriptive remarks; used instead of marks for Nursery to UKG
  entered_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (exam_id, student_id, subject_id),
  check (marks_obtained <= max_marks),
  check (marks_obtained is not null or remarks is not null)
);
create index on public.marks (student_id);

create table public.report_cards (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  pdf_url text not null,
  created_at timestamptz not null default now(),
  unique (exam_id, student_id)
);
create index on public.report_cards (student_id);

-- One row per device, so a parent gets notifications on every phone they use.
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  token text not null unique,
  platform text check (platform in ('ios', 'android', 'web')),
  created_at timestamptz not null default now()
);
create index on public.push_tokens (profile_id);

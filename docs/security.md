# Who can see and change what

RBVRR keeps every family's data private using **Row Level Security (RLS)** in the database.
The app asks the database for data, and the database itself decides which rows the
logged-in person is allowed to see. A bug in the app cannot leak another child's data,
because the database will not hand it over.

The rules live in `supabase/migrations/20261111000002_security_policies.sql` (tables) and
`supabase/migrations/20261111000003_storage.sql` (files). They are tested in
`supabase/tests/database/rls.test.sql`. Run the tests with `npx supabase test db`.

## Who can log in

- Only phone numbers that the school office has registered. Self sign-up is switched off.
- Every login has one role: **admin**, **teacher**, **parent** or **alumni**.
- Students do not have their own login. Older students use a parent's login, and the
  parent switches between children in the app.
- "Members" below means admins, teachers and parents (current school people, not alumni).

## Rules by table

| Data | Who can read it | Who can change it |
| --- | --- | --- |
| School details (name, logo, phone) | Anyone, even before logging in (the login screen shows them) | Admin |
| Profiles (names, phone numbers) | Only your own profile | Admin |
| Staff names (`staff_names` view) | Members. Shows only the name of admins and teachers, never phone numbers | Nobody (comes from profiles) |
| Classes, subjects, events, timetables, exams | Members | Admin |
| Students | Their own parents; teachers of the student's class; admin | Admin |
| Parent-child links | The parent themselves; admin | Admin |
| Notices for the whole school | Members | Admin |
| Notices for one class | Teachers of that class; parents with a child in that class; admin | Admin. Teachers can post to classes they teach and edit or delete only their own notices |
| Homework | Teachers of the class; parents with a child in the class; admin | The teacher of that subject; admin |
| Attendance | The child's parents; teachers of the child's class; admin | Any teacher of the class (class teacher or subject teacher) adds a day once, never for a future date (India time); it cannot be changed after saving except by admin, or by the class teacher cancelling a leave day (below). A child on approved leave can only be saved Absent |
| Leave requests | The child's parents; teachers of the child's class; admin | Parents apply for their own child, today up to 60 days ahead, never overlapping another pending/approved request, and can withdraw while pending (`withdraw_leave`). Only the class teacher or admin approves/rejects (`decide_leave`) |
| Leave cancellations (a leave day the child came in after all) | Same as leave requests | Only the class teacher or admin, one day at a time (`cancel_leave_day`); a day already saved Absent becomes Present |
| Marks | Teachers of the child's class; the child's parents **only after the exam's results are published**; admin | The teacher of that subject, only for students in that class and exams of that class, and only while that subject is a draft or sent back (not waiting for approval, not approved, exam not published); admin |
| Marks approval (`mark_submissions`: per exam and subject, waiting / approved / sent back) | The subject's teacher and the class teacher; admin. Parents cannot see it | Only through `submit_marks` (the subject teacher, once every student has marks or Absent; the class teacher's own subject is approved at once) and `decide_marks` (the class teacher or admin approves, or sends back with a note). When every subject of the class is approved, the exam is published to parents automatically |
| Report cards | Same as marks | Admin |
| Push tokens (phone notification ids) | Only your own | Only your own |
| Fee items (what is owed per term) | Parents with a child in the class; for items set for one student (e.g. transport), only that child's parents; admin | Admin |
| Fee payments and receipts | The child's parents; admin. Teachers cannot see fees | Admin |
| UPI payment claims ("I've paid", with the UTR) | The child's parents; admin | Parents can only submit a new, pending claim for their own child. Only the office can confirm or reject (`confirm_fee_claim`, `reject_fee_claim`: an admin user, or the database owner in Supabase Studio) |

"Teacher of a class" means the class teacher, or anyone who teaches at least one subject
in that class.

## Files (storage)

All buckets are **private**. The app gets a short-lived signed link to show a file.

| Bucket | Who can open a file | Who can upload |
| --- | --- | --- |
| `notices` | Anyone who can read the notice that points at the file | Admin; teachers into `notices/<class id>/` for classes they teach |
| `homework` | Anyone who can read the homework that points at the file | Admin; teachers into `homework/<class id>/` for classes they teach |
| `report-cards` | Anyone who can read the report card row (so parents only after publishing) | Admin |
| `avatars` | Anyone who can read the student whose photo it is | Admin |
| `gallery` | Members | Admin |

Teachers can also open and delete files they uploaded themselves. Size limits: 5 MB
(2 MB for photos). Only PDF and JPEG/PNG/WebP images are accepted.

## How it works underneath

- Small helper functions answer questions about the logged-in user, such as
  `is_admin()`, `is_teacher_of_class(class_id)`, `is_parent_of_student(student_id)` and
  `can_enter_marks(exam, student, subject)`. Every rule above is built from these.
- The helpers run with extra rights (`security definer`) so they can look across tables,
  but they only ever answer about **the person asking**, so they reveal nothing about
  anyone else.
- Any table with RLS on and no matching rule returns nothing. New tables must enable RLS
  and add rules (see `CLAUDE.md`).
